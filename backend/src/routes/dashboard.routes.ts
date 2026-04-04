import { Router } from 'express';
import { getDashboardStats, getDashboardCharts, getAtRiskStudents } from '../controllers/dashboard.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

router.get('/stats', protect, getDashboardStats);
router.get('/charts', protect, getDashboardCharts);
router.get('/at-risk', protect, getAtRiskStudents);

export default router;
