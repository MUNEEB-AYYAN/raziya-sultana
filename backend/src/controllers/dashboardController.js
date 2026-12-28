import Student from '../models/Student.js';
import Fee from '../models/Fee.js';
import Notice from '../models/Notice.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (req, res) => {
  const admin = req.admin._id;
  const month = new Date().toISOString().slice(0, 7);
  const [totalStudents, activeStudents, paidAgg, pendingAgg, monthAgg, recentFees, recentNotices] = await Promise.all([
    Student.countDocuments({ admin }), Student.countDocuments({ admin, status: 'active' }),
    Fee.aggregate([{ $match: { admin, status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Fee.aggregate([{ $match: { admin, status: 'pending' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Fee.aggregate([{ $match: { admin, status: 'paid', month } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Fee.find({ admin }).populate('student', 'fullName').sort({ updatedAt: -1 }).limit(6),
    Notice.find({ admin }).sort({ createdAt: -1 }).limit(4)
  ]);
  res.json({ stats: { totalStudents, activeStudents, paidFees: paidAgg[0]?.total || 0, pendingFees: pendingAgg[0]?.total || 0, monthlyRevenue: monthAgg[0]?.total || 0, month }, recentFees, recentNotices });
});
