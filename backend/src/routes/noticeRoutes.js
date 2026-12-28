import { Router } from 'express';
import { listNotices, createNotice } from '../controllers/noticeController.js';
const router = Router();
router.route('/').get(listNotices).post(createNotice);
export default router;
