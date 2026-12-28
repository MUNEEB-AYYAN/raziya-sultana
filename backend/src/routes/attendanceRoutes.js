import { Router } from 'express';
import { getBatchAttendance, saveBatchAttendance, getAttendanceReport } from '../controllers/attendanceController.js';

const router = Router();
router.get('/batch', getBatchAttendance);
router.put('/batch', saveBatchAttendance);
router.get('/report', getAttendanceReport);
export default router;
