import express from 'express';
import { getStudentReport } from '../controllers/report.controller';
import { protect, adminOnly } from '../middlewares/auth.middleware';

const router = express.Router();

router.get('/student/:id', protect, getStudentReport);

export default router;
