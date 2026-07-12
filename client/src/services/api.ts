import axios from 'axios';
import type {
  Transaction,
  TransactionFormData,
  TransactionFilter,
  Category,
  BalanceSummary,
} from '../types';
import { bahtToSatangs } from '../utils/formatCurrency';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────

export const authApi = {
  login: async (credentials: any) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },
  register: async (credentials: any) => {
    const { data } = await api.post('/auth/register', credentials);
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  }
};

// ─── Transactions ─────────────────────────────────────────────────────────────

export const transactionApi = {
  getAll: async (filter: TransactionFilter = {}): Promise<Transaction[]> => {
    const { data } = await api.get('/transactions', { params: filter });
    return data.data;
  },

  getById: async (id: string): Promise<Transaction> => {
    const { data } = await api.get(`/transactions/${id}`);
    return data.data;
  },

  getBalance: async (params: { startDate?: string; endDate?: string } = {}): Promise<BalanceSummary> => {
    const { data } = await api.get('/transactions/balance', { params });
    return data.data;
  },

  create: async (formData: TransactionFormData): Promise<Transaction> => {
    const payload = {
      ...formData,
      amount: bahtToSatangs(formData.amount), // convert baht → satangs
    };
    const { data } = await api.post('/transactions', payload);
    return data.data;
  },

  update: async (id: string, formData: TransactionFormData): Promise<Transaction> => {
    const payload = {
      ...formData,
      amount: bahtToSatangs(formData.amount),
    };
    const { data } = await api.put(`/transactions/${id}`, payload);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/transactions/${id}`);
  },
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const categoryApi = {
  getAll: async (type?: 'income' | 'expense'): Promise<Category[]> => {
    const { data } = await api.get('/categories', { params: type ? { type } : undefined });
    return data.data;
  },

  create: async (payload: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>): Promise<Category> => {
    const { data } = await api.post('/categories', payload);
    return data.data;
  },

  update: async (
    id: string,
    payload: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>
  ): Promise<Category> => {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
