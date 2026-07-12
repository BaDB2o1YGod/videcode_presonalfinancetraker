import React from 'react';
import CategoryManager from '../components/CategoryManager';
import { useCategories } from '../hooks/useCategories';

import { FaTags } from 'react-icons/fa';

const CategorySettings: React.FC = () => {
  const { categories, loading, error, createCategory, updateCategory, deleteCategory } = useCategories();

  return (
    <div className="animate-fade-in" style={{ padding: '24px', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }} className="gradient-text">
          <FaTags size={28} /> จัดการหมวดหมู่
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
          เพิ่ม แก้ไข หรือลบหมวดหมู่รายรับ-รายจ่ายตามที่ต้องการ
        </p>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          กำลังโหลด...
        </div>
      )}

      {error && (
        <div
          style={{
            background: 'var(--expense-light)',
            border: '1px solid rgba(244,63,94,0.3)',
            borderRadius: 10,
            padding: '12px 16px',
            color: 'var(--expense)',
            marginBottom: 16,
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {!loading && (
        <CategoryManager
          categories={categories}
          onCreate={createCategory}
          onUpdate={updateCategory}
          onDelete={deleteCategory}
        />
      )}
    </div>
  );
};

export default CategorySettings;
