import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true },
  parentPhone: { type: String, trim: true, default: '' },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  monthlyFee: { type: Number, required: true, min: 0 },
  admissionDate: { type: Date, default: Date.now },
  address: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true }
}, { timestamps: true });
studentSchema.index({ admin: 1, fullName: 'text', phone: 1 });
export default mongoose.model('Student', studentSchema);
