import { Router } from 'express';
import { createBudget, getBudgets, updateBudget, deleteBudget } from '../controllers/budget.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Protect all budget routes
router.use(requireAuth);

router.post('/', createBudget);
router.get('/', getBudgets);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);

export default router;
