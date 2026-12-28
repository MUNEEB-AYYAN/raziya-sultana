import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Leave'], required: true },
  remarks: { type: String, trim: true, maxlength: 300, default: '' },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true }
}, { timestamps: true });

attendanceSchema.index({ admin: 1, section: 1, student: 1, date: 1 }, { unique: true });
attendanceSchema.index({ admin: 1, section: 1, date: 1 });
attendanceSchema.index({ admin: 1, student: 1, date: -1 });

export default mongoose.model('Attendance', attendanceSchema);
