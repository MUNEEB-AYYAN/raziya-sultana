import { Router } from 'express';
import { listSections, createSection, updateSection, deleteSection } from '../controllers/sectionController.js';
const router = Router();
router.route('/').get(listSections).post(createSection);
router.route('/:id').patch(updateSection).delete(deleteSection);
export default router;
