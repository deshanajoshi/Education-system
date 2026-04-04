import express from 'express';
import { protect } from '../middlewares/auth.middleware';
import { schoolAdminOnly } from '../middlewares/roleCheck.middleware';
import { injectSchoolId } from '../middlewares/multiTenant.middleware';
import {
  createTeacher,
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
  updateTeacherWorkload,
} from '../controllers/teacher.controller';

const router = express.Router();

// All routes require authentication and school context
router.use(protect);
router.use(injectSchoolId);

// School admin routes
router.post('/', schoolAdminOnly, createTeacher);
router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);
router.put('/:id', schoolAdminOnly, updateTeacher);
router.delete('/:id', schoolAdminOnly, deleteTeacher);
router.patch('/:id/workload', schoolAdminOnly, updateTeacherWorkload);

export default router;
