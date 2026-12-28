import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  audience: { type: String, enum: ['all', 'section'], default: 'all' },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', default: null },
  category: { type: String, enum: ['general', 'holiday', 'exam', 'fees'], default: 'general' },
  publishAt: { type: Date, default: Date.now },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true }
}, { timestamps: true });
export default mongoose.model('Notice', noticeSchema);
