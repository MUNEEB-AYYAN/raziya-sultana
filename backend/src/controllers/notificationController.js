import Student from '../models/Student.js';
import { sendNotification } from '../services/notificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const { message, section, studentIds, channel = 'whatsapp' } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Write a message before sending.' });
  const filter = { admin: req.admin._id, status: 'active' };
  if (Array.isArray(studentIds) && studentIds.length) filter._id = { $in: studentIds };
  else if (section) filter.section = section;
  const students = await Student.find(filter).select('phone parentPhone');
  const recipients = [...new Set(students.map(s => s.parentPhone || s.phone).filter(Boolean))];
  const result = await sendNotification({ recipients, message, channel });
  res.json({ result, recipientCount: recipients.length });
});
