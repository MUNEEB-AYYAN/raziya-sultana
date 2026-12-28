import 'dotenv/config';
import { connectDB } from './config/db.js';
import mongoose from 'mongoose';
import Admin from './models/Admin.js';
import Section from './models/Section.js';
import Student from './models/Student.js';

await connectDB();
try {
  const email = process.env.ADMIN_EMAIL;
  if (!email || !process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.');
  let admin = await Admin.findOne({ email });
  if (!admin) admin = await Admin.create({ name: process.env.ADMIN_NAME || 'raziya-sultana Admin', email, password: process.env.ADMIN_PASSWORD });
  const count = await Section.countDocuments({ admin: admin._id });
  if (!count) {
    const sections = await Section.insertMany([
      { name: 'Class 1st–7th', description: 'All subjects with strong foundation', standards: ['1st','2nd','3rd','4th','5th','6th','7th'], medium: 'Mixed', admin: admin._id },
      { name: 'Class 8th–10th', description: 'English, Marathi, Science and Mathematics', standards: ['8th','9th','10th'], medium: 'Mixed', admin: admin._id },
      { name: 'Science Batch', description: 'Focused science preparation', standards: ['9th','10th'], medium: 'English', admin: admin._id },
      { name: 'Girls Batch', description: 'Separate batch for girls', standards: ['8th','9th','10th'], medium: 'Mixed', girlsOnly: true, admin: admin._id }
    ]);
    await Student.insertMany([
      { fullName: 'Aarav Shaikh', phone: '9000000001', parentPhone: '9000000011', section: sections[0]._id, monthlyFee: 1200, admin: admin._id },
      { fullName: 'Sara Khan', phone: '9000000002', parentPhone: '9000000012', section: sections[3]._id, monthlyFee: 1500, admin: admin._id },
      { fullName: 'Rehan Patel', phone: '9000000003', parentPhone: '9000000013', section: sections[1]._id, monthlyFee: 1500, admin: admin._id }
    ]);
  }
  console.log(`Seed complete. Admin: ${email}`);
} finally {
  await mongoose.disconnect();
}
