import express from 'express';
import { getAttendance, markAttendance, batchAttendance } from '../controllers/attendance.controller';
import { protect, adminOnly } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/')
  .get(protect, getAttendance)
  .post(protect, markAttendance); // Teachers can also mark

router.post('/batch', protect, batchAttendance);

export default router;
