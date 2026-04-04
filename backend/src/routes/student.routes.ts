import express from 'express';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/student.controller';
import { protect, adminOnly } from '../middlewares/auth.middleware';
import { injectSchoolId } from '../middlewares/multiTenant.middleware';

const router = express.Router();

// All routes require authentication and school context
router.use(protect);
router.use(injectSchoolId);

router.route('/')
  .get(getStudents)
  .post(adminOnly, createStudent);

router.route('/:id')
  .put(adminOnly, updateStudent)
  .delete(adminOnly, deleteStudent);

export default router;
