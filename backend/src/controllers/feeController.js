import Fee from '../models/Fee.js';
import Student from '../models/Student.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendNotification } from '../services/notificationService.js';

const receiptNo = () => `raziya-sultana-${Date.now().toString().slice(-8)}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

export const listFees = asyncHandler(async (req, res) => {
  const filter = { admin: req.admin._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.month) filter.month = req.query.month;
  const fees = await Fee.find(filter).populate('student', 'fullName phone parentPhone').populate('section', 'name').sort({ createdAt: -1 }).limit(500);
  res.json({ fees });
});
export const createFee = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ _id: req.body.student, admin: req.admin._id });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  const fee = await Fee.create({ student: student._id, section: student.section, amount: req.body.amount ?? student.monthlyFee, month: req.body.month, note: req.body.note || '', admin: req.admin._id });
  await fee.populate([{ path: 'student', select: 'fullName phone' }, { path: 'section', select: 'name' }]);
  res.status(201).json({ fee });
});
export const markPaid = asyncHandler(async (req, res) => {
  const fee = await Fee.findOne({ _id: req.params.id, admin: req.admin._id }).populate('student', 'fullName phone parentPhone');
  if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
  if (fee.status === 'pending') {
    fee.status = 'paid'; fee.paidAt = new Date(); fee.receiptNumber = receiptNo();
    await fee.save();
    const phone = fee.student.parentPhone || fee.student.phone;
    const message = `raziya-sultana Academy: Fee of ₹${fee.amount} for ${fee.month} received for ${fee.student.fullName}. Receipt ${fee.receiptNumber}. Thank you.`;
    const notification = await sendNotification({ recipients: phone ? [phone] : [], message, channel: 'whatsapp' });
    await fee.populate('section', 'name');
    return res.json({ fee, notification });
  }
  await fee.populate('section', 'name');
  res.json({ fee, notification: { status: 'already_paid', sent: 0 } });
});
export const receiptData = asyncHandler(async (req, res) => {
  const fee = await Fee.findOne({ _id: req.params.id, admin: req.admin._id, status: 'paid' }).populate('student', 'fullName phone').populate('section', 'name');
  if (!fee) return res.status(404).json({ message: 'Paid receipt not found.' });
  res.json({ receipt: { academy: 'raziya-sultana ACADEMY', student: fee.student.fullName, phone: fee.student.phone, section: fee.section.name, amount: fee.amount, month: fee.month, paidAt: fee.paidAt, status: fee.status, receiptNumber: fee.receiptNumber } });
});
