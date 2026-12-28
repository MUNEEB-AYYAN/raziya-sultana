import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  standards: [{ type: String, trim: true }],
  medium: { type: String, enum: ['English', 'Semi-English', 'Urdu', 'Mixed'], default: 'English' },
  girlsOnly: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true }
}, { timestamps: true });
sectionSchema.index({ admin: 1, name: 1 }, { unique: true });
export default mongoose.model('Section', sectionSchema);
