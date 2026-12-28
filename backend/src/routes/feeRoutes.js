import { Router } from 'express';
import { listFees, createFee, markPaid, receiptData } from '../controllers/feeController.js';
const router = Router();
router.route('/').get(listFees).post(createFee);
router.patch('/:id/pay', markPaid);
router.get('/:id/receipt', receiptData);
export default router;
