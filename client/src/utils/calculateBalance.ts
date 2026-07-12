import type { Transaction } from '../types';

/**
 * Calculates balance summary from an array of transactions
 * All values returned are in satangs (integers)
 */
export const calculateBalance = (transactions: Transaction[]) => {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  }

  const balance = totalIncome - totalExpense;

  return { totalIncome, totalExpense, balance };
};

/**
 * Groups transactions by category and calculates totals for pie chart
 */
export const calculateCategoryTotals = (
  transactions: Transaction[],
  type: 'income' | 'expense' = 'expense'
) => {
  const filtered = transactions.filter((tx) => tx.type === type);
  const totals: Record<string, { amount: number; category: Transaction['category'] }> = {};

  for (const tx of filtered) {
    if (!totals[tx.categoryId]) {
      totals[tx.categoryId] = { amount: 0, category: tx.category };
    }
    totals[tx.categoryId].amount += tx.amount;
  }

  const total = Object.values(totals).reduce((sum, v) => sum + v.amount, 0);

  return Object.entries(totals).map(([, value]) => ({
    name: value.category.name,
    value: value.amount,
    color: value.category.color,
    icon: value.category.icon,
    percentage: total > 0 ? Math.round((value.amount / total) * 100) : 0,
  }));
};

/**
 * Returns date range boundaries for a given period string
 */
export const getDateRange = (period: string): { startDate: string; endDate: string } => {
  const now = new Date();
  let startDate: Date;
  let endDate: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      break;
    case 'this_month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      break;
    case 'last_month':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      break;
    case 'this_year':
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  }

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};
