import { useState, useEffect, useCallback } from 'react';
import type { Category } from '../types';
import { categoryApi } from '../services/api';

export const useCategories = (type?: 'income' | 'expense') => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoryApi.getAll(type);
      setCategories(data);
    } catch (err) {
      setError('ไม่สามารถโหลดหมวดหมู่ได้');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (payload: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>) => {
    const cat = await categoryApi.create(payload);
    setCategories((prev) => [...prev, cat]);
    return cat;
  };

  const updateCategory = async (
    id: string,
    payload: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>
  ) => {
    const cat = await categoryApi.update(id, payload);
    setCategories((prev) => prev.map((c) => (c.id === id ? cat : c)));
    return cat;
  };

  const deleteCategory = async (id: string) => {
    await categoryApi.delete(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    categories,
    loading,
    error,
    refresh: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};
