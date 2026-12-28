import Student from '../models/Student.js';
import Section from '../models/Section.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listStudents = asyncHandler(async (req, res) => {
  const { q = '', section, status } = req.query;
  const filter = { admin: req.admin._id };
  if (section) filter.section = section;
  if (status) filter.status = status;
  if (q) filter.$or = [{ fullName: { $regex: q, $options: 'i' } }, { phone: { $regex: q, $options: 'i' } }];
  const students = await Student.find(filter).populate('section', 'name').sort({ createdAt: -1 }).limit(500);
  res.json({ students });
});
export const createStudent = asyncHandler(async (req, res) => {
  const section = await Section.findOne({ _id: req.body.section, admin: req.admin._id });
  if (!section) return res.status(400).json({ message: 'Choose a valid batch.' });
  const student = await Student.create({ ...req.body, admin: req.admin._id });
  await student.populate('section', 'name');
  res.status(201).json({ student });
});
export const getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ _id: req.params.id, admin: req.admin._id }).populate('section', 'name');
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  res.json({ student });
});
export const updateStudent = asyncHandler(async (req, res) => {
  if (req.body.section && !await Section.exists({ _id: req.body.section, admin: req.admin._id })) return res.status(400).json({ message: 'Choose a valid batch.' });
  const student = await Student.findOneAndUpdate({ _id: req.params.id, admin: req.admin._id }, req.body, { new: true, runValidators: true }).populate('section', 'name');
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  res.json({ student });
});
export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findOneAndDelete({ _id: req.params.id, admin: req.admin._id });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  res.json({ message: 'Student deleted.' });
});
