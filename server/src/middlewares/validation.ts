import { body, param, query } from 'express-validator';

// Transaction validation rules
export const validateCreateTransaction = [
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('ประเภทต้องเป็น income หรือ expense'),
  body('amount')
    .isInt({ min: 1 })
    .withMessage('จำนวนเงินต้องเป็นจำนวนเต็มบวก (หน่วยสตางค์)'),
  body('categoryId')
    .notEmpty()
    .withMessage('กรุณาเลือกหมวดหมู่'),
  body('date')
    .isISO8601()
    .withMessage('วันที่ไม่ถูกต้อง (รูปแบบ ISO 8601)'),
  body('note')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('บันทึกย่อต้องไม่เกิน 500 ตัวอักษร'),
];

export const validateUpdateTransaction = [
  param('id').isUUID().withMessage('ID ไม่ถูกต้อง'),
  ...validateCreateTransaction,
];

export const validateTransactionId = [
  param('id').isUUID().withMessage('ID ไม่ถูกต้อง'),
];

export const validateTransactionQuery = [
  query('type').optional().isIn(['income', 'expense']).withMessage('ประเภทต้องเป็น income หรือ expense'),
  query('categoryId').optional().isUUID().withMessage('categoryId ไม่ถูกต้อง'),
  query('startDate').optional().isISO8601().withMessage('startDate ไม่ถูกต้อง'),
  query('endDate').optional().isISO8601().withMessage('endDate ไม่ถูกต้อง'),
  query('search').optional().isString(),
];

// Category validation rules
export const validateCreateCategory = [
  body('name')
    .notEmpty()
    .withMessage('ชื่อหมวดหมู่ห้ามว่าง')
    .isLength({ max: 50 })
    .withMessage('ชื่อหมวดหมู่ต้องไม่เกิน 50 ตัวอักษร'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('ประเภทต้องเป็น income หรือ expense'),
  body('icon')
    .notEmpty()
    .withMessage('กรุณาระบุ icon'),
  body('color')
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('color ต้องเป็น hex code เช่น #FF6384'),
];

export const validateUpdateCategory = [
  param('id').isUUID().withMessage('ID ไม่ถูกต้อง'),
  ...validateCreateCategory,
];

export const validateCategoryId = [
  param('id').isUUID().withMessage('ID ไม่ถูกต้อง'),
];
