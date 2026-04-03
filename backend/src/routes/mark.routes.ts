import express from 'express';
import { getMarks, addMark } from '../controllers/mark.controller';
import { protect } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/')
  .get(protect, getMarks)
  .post(protect, addMark); // Teachers can also add marks

export default router;
