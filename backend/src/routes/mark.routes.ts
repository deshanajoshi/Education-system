import express from 'express';
import { getMarks, addMark } from '../controllers/mark.controller';
import { protect } from '../middlewares/auth.middleware';
import { injectSchoolId } from '../middlewares/multiTenant.middleware';

const router = express.Router();

// All routes require authentication and school context
router.use(protect);
router.use(injectSchoolId);

router.route('/')
  .get(getMarks)
  .post(addMark);

export default router;
