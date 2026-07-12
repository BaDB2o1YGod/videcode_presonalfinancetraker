export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string; // hex code
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // stored in satangs (integer)
  categoryId: string;
  date: string; // ISO 8601
  note?: string;
  createdAt: string;
  updatedAt: string;
  category: Category;
}

export interface TransactionFormData {
  type: TransactionType;
  amount: number; // in baht (UI), converted to satangs before sending
  categoryId: string;
  date: string;
  note?: string;
}

export interface BalanceSummary {
  totalIncome: number; // satangs
  totalExpense: number; // satangs
  balance: number; // satangs
}

export interface TransactionFilter {
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export type DateRange = 'today' | 'this_month' | 'last_month' | 'this_year' | 'custom';

export interface PieChartData {
  name: string;
  value: number; // satangs
  color: string;
  percentage: number;
}
