import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { categoryService } from '../services/category.service';
import { createError } from '../middlewares/errorHandler';

export const categoryController = {
  // GET /api/categories
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { type } = req.query as { type?: 'income' | 'expense' };
      const categories = await categoryService.getAll(req.user!.id, type);
      res.json({ success: true, data: categories });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/categories
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const category = await categoryService.create(req.body, req.user!.id);
      res.status(201).json({ success: true, data: category });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/categories/:id
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      const category = await categoryService.update(req.params.id, req.user!.id, req.body);
      res.json({ success: true, data: category });
    } catch (err) {
      if ((err as Error).message.includes('ไม่สามารถ') || (err as Error).message.includes('ไม่พบ')) {
        return next(createError((err as Error).message, 403));
      }
      next(err);
    }
  },

  // DELETE /api/categories/:id
  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return next(createError(errors.array()[0].msg as string, 400));
      }

      await categoryService.delete(req.params.id, req.user!.id);
      res.json({ success: true, message: 'ลบหมวดหมู่สำเร็จ' });
    } catch (err) {
      if ((err as Error).message.includes('ไม่สามารถ') || (err as Error).message.includes('ไม่พบ')) {
        return next(createError((err as Error).message, 403));
      }
      next(err);
    }
  },
};
