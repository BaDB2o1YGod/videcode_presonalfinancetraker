import { prisma } from '../lib/prisma';
import type { TransactionType } from '@prisma/client';

export interface CreateCategoryData {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export const categoryService = {
  async getAll(userId: string, type?: TransactionType) {
    return prisma.category.findMany({
      where: { userId, ...(type ? { type } : {}) },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  },

  async getById(id: string, userId: string) {
    return prisma.category.findFirst({ where: { id, userId } });
  },

  async create(data: CreateCategoryData, userId: string) {
    return prisma.category.create({
      data: {
        ...data,
        userId,
        isDefault: false,
      },
    });
  },

  async update(id: string, userId: string, data: CreateCategoryData) {
    // Only allow updating user-created categories (isDefault=false)
    const existing = await prisma.category.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('ไม่พบหมวดหมู่');
    if (existing.isDefault) throw new Error('ไม่สามารถแก้ไขหมวดหมู่เริ่มต้นได้');

    return prisma.category.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    const existing = await prisma.category.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('ไม่พบหมวดหมู่');
    if (existing.isDefault) throw new Error('ไม่สามารถลบหมวดหมู่เริ่มต้นได้');

    // Check if any transaction uses this category
    const txCount = await prisma.transaction.count({ where: { categoryId: id } });
    if (txCount > 0) {
      throw new Error(`ไม่สามารถลบหมวดหมู่ที่มีรายการอยู่ ${txCount} รายการ`);
    }

    return prisma.category.delete({ where: { id } });
  },
};
