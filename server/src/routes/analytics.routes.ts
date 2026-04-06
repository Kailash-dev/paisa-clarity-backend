import { Router } from 'express';
import { getMonthlySpend, getCategoryBreakdown, getTopMerchants } from '../controllers/analytics.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// All analytics routes require auth
router.use(requireAuth);

router.get('/monthly', getMonthlySpend);
router.get('/categories', getCategoryBreakdown);
router.get('/merchants', getTopMerchants);

export default router;
