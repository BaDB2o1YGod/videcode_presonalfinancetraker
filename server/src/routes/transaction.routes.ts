import { Router } from 'express';
import { transactionController } from '../controllers/transaction.controller';
import {
  validateCreateTransaction,
  validateUpdateTransaction,
  validateTransactionId,
  validateTransactionQuery,
} from '../middlewares/validation';

const router = Router();

// GET /api/transactions?type=&categoryId=&startDate=&endDate=&search=
router.get('/', validateTransactionQuery, transactionController.getAll);

// GET /api/transactions/balance?startDate=&endDate=
router.get('/balance', transactionController.getBalance);

// GET /api/transactions/:id
router.get('/:id', validateTransactionId, transactionController.getById);

// POST /api/transactions
router.post('/', validateCreateTransaction, transactionController.create);

// PUT /api/transactions/:id
router.put('/:id', validateUpdateTransaction, transactionController.update);

// DELETE /api/transactions/:id
router.delete('/:id', validateTransactionId, transactionController.delete);

export { router as transactionRoutes };
