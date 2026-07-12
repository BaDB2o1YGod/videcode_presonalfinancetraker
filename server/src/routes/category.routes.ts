import { Router } from 'express';
import { categoryController } from '../controllers/category.controller';
import {
  validateCreateCategory,
  validateUpdateCategory,
  validateCategoryId,
} from '../middlewares/validation';

const router = Router();

// GET /api/categories?type=income|expense
router.get('/', categoryController.getAll);

// POST /api/categories
router.post('/', validateCreateCategory, categoryController.create);

// PUT /api/categories/:id
router.put('/:id', validateUpdateCategory, categoryController.update);

// DELETE /api/categories/:id
router.delete('/:id', validateCategoryId, categoryController.delete);

export { router as categoryRoutes };
