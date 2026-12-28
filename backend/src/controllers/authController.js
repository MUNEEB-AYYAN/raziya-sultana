import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const issueToken = admin => jwt.sign({ sub: admin._id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password');
  if (!admin || !(await admin.comparePassword(password || ''))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: issueToken(admin), admin: { id: admin._id, name: admin.name, email: admin.email } });
});
export const me = asyncHandler(async (req, res) => res.json({ admin: req.admin }));
