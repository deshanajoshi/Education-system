import express from 'express';
import { getTimetable, addTimetableEntry, generateTimetable } from '../controllers/timetable.controller';
import { protect, adminOnly } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/')
  .get(protect, getTimetable)
  .post(protect, adminOnly, addTimetableEntry);

router.post('/generate', protect, adminOnly, generateTimetable);

export default router;
