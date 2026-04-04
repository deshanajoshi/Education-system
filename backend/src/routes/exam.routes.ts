import express from 'express';
import { protect } from '../middlewares/auth.middleware';
import { teacherOnly } from '../middlewares/roleCheck.middleware';
import { injectSchoolId } from '../middlewares/multiTenant.middleware';
import {
  createExam,
  getAllExams,
  getExamById,
  updateExam,
  deleteExam,
  publishExamResults,
} from '../controllers/exam.controller';

const router = express.Router();

// All routes require authentication and school context
router.use(protect);
router.use(injectSchoolId);

// Teacher and admin routes
router.post('/', teacherOnly, createExam);
router.get('/', getAllExams);
router.get('/:id', getExamById);
router.put('/:id', teacherOnly, updateExam);
router.delete('/:id', teacherOnly, deleteExam);
router.post('/:id/publish', teacherOnly, publishExamResults);

export default router;
