import mongoose from 'mongoose';

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  amount: { type: Number, required: true, min: 0 },
  month: { type: String, required: true }, // YYYY-MM
  status: { type: String, enum: ['paid', 'pending'], default: 'pending' },
  paidAt: Date,
  receiptNumber: { type: String, unique: true, sparse: true },
  note: { type: String, trim: true, default: '' },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true }
}, { timestamps: true });
feeSchema.index({ admin: 1, month: 1, status: 1 });
feeSchema.index({ student: 1, month: 1 }, { unique: true });
export default mongoose.model('Fee', feeSchema);
