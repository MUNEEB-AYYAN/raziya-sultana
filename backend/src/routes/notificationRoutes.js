import { Router } from 'express';
import { sendMessage } from '../controllers/notificationController.js';
const router = Router();
router.post('/send', sendMessage);
export default router;
