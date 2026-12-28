import mongoose from 'mongoose';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Section from '../models/Section.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const STATUSES = ['Present', 'Absent', 'Leave'];
const validId = value => mongoose.isValidObjectId(value);
function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export const getBatchAttendance = asyncHandler(async (req, res) => {
  const { sectionId, date: dateValue } = req.query;
  if (!validId(sectionId)) return res.status(400).json({ message: 'Choose a valid batch.' });
  const date = parseDate(dateValue);
  if (!date) return res.status(400).json({ message: 'Choose a valid attendance date.' });

  const section = await Section.findOne({ _id: sectionId, admin: req.admin._id });
  if (!section) return res.status(404).json({ message: 'Batch not found.' });

  const [students, records] = await Promise.all([
    Student.find({ admin: req.admin._id, section: sectionId, status: 'active' })
      .select('fullName phone status section').sort({ fullName: 1 }).lean(),
    Attendance.find({ admin: req.admin._id, section: sectionId, date })
      .select('student status remarks').lean()
  ]);
  const byStudent = new Map(records.map(record => [String(record.student), record]));
  res.json({
    section: { _id: section._id, name: section.name },
    date: dateValue,
    students: students.map(student => {
      const record = byStudent.get(String(student._id));
      return { ...student, attendanceId: record?._id || null, attendanceStatus: record?.status || '', remarks: record?.remarks || '' };
    })
  });
});

export const saveBatchAttendance = asyncHandler(async (req, res) => {
  const { sectionId, date: dateValue, records } = req.body;
  if (!validId(sectionId)) return res.status(400).json({ message: 'Choose a valid batch.' });
  const date = parseDate(dateValue);
  if (!date) return res.status(400).json({ message: 'Choose a valid attendance date.' });
  if (!Array.isArray(records) || records.length === 0) return res.status(400).json({ message: 'Add at least one student attendance record.' });
  if (records.length > 500) return res.status(400).json({ message: 'A batch cannot contain more than 500 students.' });

  const section = await Section.findOne({ _id: sectionId, admin: req.admin._id });
  if (!section) return res.status(404).json({ message: 'Batch not found.' });

  const ids = records.map(record => String(record.studentId || ''));
  if (ids.some(id => !validId(id)) || new Set(ids).size !== ids.length) {
    return res.status(400).json({ message: 'Student list contains an invalid or duplicate student.' });
  }
  if (records.some(record => !STATUSES.includes(record.status))) {
    return res.status(400).json({ message: 'Attendance status must be Present, Absent or Leave.' });
  }

  const students = await Student.find({
    _id: { $in: ids }, admin: req.admin._id, section: sectionId, status: 'active'
  }).select('_id').lean();
  if (students.length !== ids.length) {
    return res.status(400).json({ message: 'One or more students do not belong to this active batch.' });
  }

  const operations = records.map(record => ({
    updateOne: {
      filter: { admin: req.admin._id, section: sectionId, student: record.studentId, date },
      update: { $set: { status: record.status, remarks: String(record.remarks || '').trim().slice(0, 300) },
        $setOnInsert: { admin: req.admin._id, section: sectionId, student: record.studentId, date } },
      upsert: true
    }
  }));
  await Attendance.bulkWrite(operations, { ordered: true });
  res.json({ message: 'Batch attendance saved successfully.', savedCount: records.length });
});

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const { sectionId, month } = req.query;
  if (!validId(sectionId)) return res.status(400).json({ message: 'Choose a valid batch.' });
  if (!/^\d{4}-\d{2}$/.test(String(month || '')) || Number(month.slice(5, 7)) < 1 || Number(month.slice(5, 7)) > 12) {
    return res.status(400).json({ message: 'Choose a valid month.' });
  }

  const section = await Section.findOne({ _id: sectionId, admin: req.admin._id });
  if (!section) return res.status(404).json({ message: 'Batch not found.' });

  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const [students, records] = await Promise.all([
    Student.find({ admin: req.admin._id, section: section._id, status: 'active' })
      .select('_id fullName phone').sort({ fullName: 1 }).lean(),
    Attendance.find({ admin: req.admin._id, section: section._id, date: { $gte: start, $lt: end } })
      .populate('student', 'fullName').sort({ date: 1 }).lean()
  ]);

  const summariesByStudent = new Map(students.map(student => [String(student._id), {
    studentId: student._id, fullName: student.fullName, phone: student.phone,
    Present: 0, Absent: 0, Leave: 0, marked: 0, attendancePercentage: 0, dailyStatuses: {}
  }]));
  const totals = { Present: 0, Absent: 0, Leave: 0 };
  for (const record of records) {
    totals[record.status] = (totals[record.status] || 0) + 1;
    const studentId = String(record.student?._id || record.student);
    const summary = summariesByStudent.get(studentId);
    if (!summary) continue;
    summary[record.status] += 1;
    summary.marked += 1;
    summary.dailyStatuses[new Date(record.date).toISOString().slice(0, 10)] = record.status;
  }

  const studentSummaries = [...summariesByStudent.values()].map(summary => {
    // Approved Leave is excluded from the percentage denominator, so it does not lower attendance.
    const eligibleDays = summary.Present + summary.Absent;
    summary.eligibleDays = eligibleDays;
    summary.attendancePercentage = eligibleDays ? Math.round((summary.Present / eligibleDays) * 100) : 0;
    summary.lowAttendance = eligibleDays > 0 && summary.attendancePercentage < 75;
    return summary;
  });
  const marked = totals.Present + totals.Absent + totals.Leave;
  const eligibleEntries = totals.Present + totals.Absent;
  res.json({
    month, section: { _id: section._id, name: section.name }, totals, marked, eligibleEntries,
    attendancePercentage: eligibleEntries ? Math.round((totals.Present / eligibleEntries) * 100) : 0,
    lowAttendanceCount: studentSummaries.filter(student => student.lowAttendance).length,
    studentSummaries, records
  });
});
