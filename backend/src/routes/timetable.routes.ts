import express from 'express';
import { getTimetable, addTimetableEntry, generateTimetable } from '../controllers/timetable.controller';
import { protect, adminOnly } from '../middlewares/auth.middleware';
import { injectSchoolId } from '../middlewares/multiTenant.middleware';

const router = express.Router();

// All routes require authentication and school context
router.use(protect);
router.use(injectSchoolId);

router.route('/')
  .get(getTimetable)
  .post(adminOnly, addTimetableEntry);

router.post('/generate', adminOnly, generateTimetable);

export default router;
