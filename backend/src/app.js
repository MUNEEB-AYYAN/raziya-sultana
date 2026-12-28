import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import sectionRoutes from './routes/sectionRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import noticeRoutes from './routes/noticeRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import { protect } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(helmet());

const allowedOrigins = [
  "http://localhost:5173",
  "https://raziya-sultana.vercel.app"
];

app.use(cors({
    allowedOrigins: process.env.CLIENT_ORIGIN
        ? process.env.CLIENT_ORIGIN.split(',').map(o => o.trim())
        : ['http://localhost:5173','https://raziya-sultana.vercel.app'],
    credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'raziya-sultana Academy API' }));

app.get('/', (req, res) => {
  res.json({ message: 'Raziya Sultana Academy API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/sections', protect, sectionRoutes);
app.use('/api/students', protect, studentRoutes);
app.use('/api/fees', protect, feeRoutes);
app.use('/api/notices', protect, noticeRoutes);
app.use('/api/notifications', protect, notificationRoutes);
app.use('/api/dashboard', protect, dashboardRoutes);
app.use('/api/attendance', protect, attendanceRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
