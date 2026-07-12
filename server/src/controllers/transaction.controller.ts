import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { transactionService } from '../services/transaction.service';
import { createError } from '../middlewares/errorHandler';

export const transactionController = {
  // GET /api/transactions
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const { type, categoryId, startDate, endDate, search } = req.query as Record<string, string>;
      const transactions = await transactionService.getAll({
        userId: req.user!.id,
        type: type as 'income' | 'expense' | undefined,
        categoryId,
        startDate,
        endDate,
        search,
      });

      res.json({ success: true, data: transactions });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/transactions/balance
  async getBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query as Record<string, string>;
      const balance = await transactionService.getBalance(req.user!.id, { startDate, endDate });
      res.json({ success: true, data: balance });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/transactions/:id
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const transaction = await transactionService.getById(req.params.id, req.user!.id);
      if (!transaction) return next(createError('ไม่พบรายการ', 404));
      res.json({ success: true, data: transaction });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/transactions
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const transaction = await transactionService.create(req.body, req.user!.id);
      res.status(201).json({ success: true, data: transaction });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/transactions/:id
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const existing = await transactionService.getById(req.params.id, req.user!.id);
      if (!existing) return next(createError('ไม่พบรายการ', 404));

      const transaction = await transactionService.update(req.params.id, req.user!.id, req.body);
      res.json({ success: true, data: transaction });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/transactions/:id
  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const existing = await transactionService.getById(req.params.id, req.user!.id);
      if (!existing) return next(createError('ไม่พบรายการ', 404));

      await transactionService.delete(req.params.id, req.user!.id);
      res.json({ success: true, message: 'ลบรายการสำเร็จ' });
    } catch (err) {
      next(err);
    }
  },
};
