import { Router } from 'express';
import { 
  importSms, 
  getTransactions, 
  getTransactionById, 
  updateTransaction, 
  deleteTransaction 
} from '../controllers/transaction.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Protect all routes
router.use(requireAuth);

router.post('/import', importSms);
router.get('/', getTransactions);
router.get('/:id', getTransactionById);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
