import express from 'express';
import { protect } from '../middlewares/auth.middleware';
import { superAdminOnly, schoolAdminOnly } from '../middlewares/roleCheck.middleware';
import {
  createSchool,
  getAllSchools,
  getSchoolById,
  updateSchool,
  deleteSchool,
} from '../controllers/school.controller';

const router = express.Router();

// All routes require authentication
router.use(protect);

// SuperAdmin only routes
router.post('/', superAdminOnly, createSchool);
router.get('/', superAdminOnly, getAllSchools);
router.delete('/:id', superAdminOnly, deleteSchool);

// SuperAdmin and SchoolAdmin routes
router.get('/:id', schoolAdminOnly, getSchoolById);
router.put('/:id', schoolAdminOnly, updateSchool);

export default router;
