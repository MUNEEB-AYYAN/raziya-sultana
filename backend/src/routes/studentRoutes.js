import { Router } from 'express';
import { listStudents, createStudent, getStudent, updateStudent, deleteStudent } from '../controllers/studentController.js';
const router = Router();
router.route('/').get(listStudents).post(createStudent);
router.route('/:id').get(getStudent).patch(updateStudent).delete(deleteStudent);
export default router;
