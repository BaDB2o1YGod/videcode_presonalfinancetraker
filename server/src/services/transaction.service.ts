import { prisma } from '../lib/prisma';
import type { TransactionType } from '@prisma/client';

export interface CreateTransactionData {
  type: TransactionType;
  amount: number; // in satangs
  categoryId: string;
  date: string;
  note?: string;
}

export interface TransactionFilter {
  userId: string;
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export const transactionService = {
  async getAll(filter: TransactionFilter) {
    const where: Record<string, unknown> = { userId: filter.userId };

    if (filter.type) where.type = filter.type;
    if (filter.categoryId) where.categoryId = filter.categoryId;
    if (filter.search) {
      where.note = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.startDate || filter.endDate) {
      where.date = {
        ...(filter.startDate ? { gte: new Date(filter.startDate) } : {}),
        ...(filter.endDate ? { lte: new Date(filter.endDate) } : {}),
      };
    }

    return prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
    });
  },

  async getById(id: string, userId: string) {
    return prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });
  },

  async create(data: CreateTransactionData, userId: string) {
    return prisma.transaction.create({
      data: {
        userId,
        type: data.type,
        amount: data.amount,
        categoryId: data.categoryId,
        date: new Date(data.date),
        note: data.note,
      },
      include: { category: true },
    });
  },

  async update(id: string, userId: string, data: CreateTransactionData) {
    // findFirst to ensure ownership
    const tx = await prisma.transaction.findFirst({ where: { id, userId } });
    if (!tx) throw new Error('Transaction not found or unauthorized');

    return prisma.transaction.update({
      where: { id },
      data: {
        type: data.type,
        amount: data.amount,
        categoryId: data.categoryId,
        date: new Date(data.date),
        note: data.note,
      },
      include: { category: true },
    });
  },

  async delete(id: string, userId: string) {
    const tx = await prisma.transaction.findFirst({ where: { id, userId } });
    if (!tx) throw new Error('Transaction not found or unauthorized');
    return prisma.transaction.delete({ where: { id } });
  },

  // Calculate balance: income - expense (result in satangs)
  async getBalance(userId: string, filter: { startDate?: string; endDate?: string } = {}) {
    const where: Record<string, unknown> = { userId };
    if (filter.startDate || filter.endDate) {
      where.date = {
        ...(filter.startDate ? { gte: new Date(filter.startDate) } : {}),
        ...(filter.endDate ? { lte: new Date(filter.endDate) } : {}),
      };
    }

    const [incomeResult, expenseResult] = await Promise.all([
      prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { ...where, type: 'income' },
      }),
      prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { ...where, type: 'expense' },
      }),
    ]);

    const totalIncome = incomeResult._sum.amount ?? 0;
    const totalExpense = expenseResult._sum.amount ?? 0;
    const balance = totalIncome - totalExpense;

    return { totalIncome, totalExpense, balance };
  },
};
