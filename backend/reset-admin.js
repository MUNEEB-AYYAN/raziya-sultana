
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import Admin from './src/models/Admin.js';

async function resetAdmin() {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD is missing in .env');
    }

    let admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      admin = new Admin({
        name: process.env.ADMIN_NAME || 'raziya-sultana Academy Admin',
        email,
        password
      });
    } else {
      admin.name = process.env.ADMIN_NAME || admin.name;
      admin.password = password;
    }

    // The Admin model automatically hashes the password.
    await admin.save();

    console.log('Admin account successfully created/updated.');
    console.log('Login email:', email);
    console.log('Password reset completed.');
  } catch (error) {
    console.error('Admin reset failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

resetAdmin();
