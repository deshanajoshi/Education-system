import { Router } from 'express';
import { getDashboardStats, getDashboardCharts } from '../controllers/dashboard.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

router.get('/stats', protect, getDashboardStats);
router.get('/charts', protect, getDashboardCharts);

export default router;
