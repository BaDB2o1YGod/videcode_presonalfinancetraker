import { useState, useEffect, useCallback } from 'react';
import type { Transaction, TransactionFormData, TransactionFilter } from '../types';
import { transactionApi } from '../services/api';

export const useTransactions = (filter: TransactionFilter = {}) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterKey = JSON.stringify(filter);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await transactionApi.getAll(filter);
      setTransactions(data);
    } catch (err) {
      setError('ไม่สามารถโหลดรายการได้');
      console.error(err);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const createTransaction = async (formData: TransactionFormData) => {
    const tx = await transactionApi.create(formData);
    setTransactions((prev) => [tx, ...prev]);
    return tx;
  };

  const updateTransaction = async (id: string, formData: TransactionFormData) => {
    const tx = await transactionApi.update(id, formData);
    setTransactions((prev) => prev.map((t) => (t.id === id ? tx : t)));
    return tx;
  };

  const deleteTransaction = async (id: string) => {
    await transactionApi.delete(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  return {
    transactions,
    loading,
    error,
    refresh: fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
};
