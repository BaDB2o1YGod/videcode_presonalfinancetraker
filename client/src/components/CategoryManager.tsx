import React, { useState } from 'react';
import { FaPlus, FaPencilAlt, FaTrash, FaTimes, FaSave, FaArrowDown, FaArrowUp } from 'react-icons/fa';
import type { Category } from '../types';
import ConfirmModal from './ConfirmModal';
import { IconRenderer } from './IconRenderer';

interface CategoryManagerProps {
  categories: Category[];
  onCreate: (data: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>) => Promise<unknown>;
  onUpdate: (id: string, data: Omit<Category, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'>) => Promise<unknown>;
  onDelete: (id: string) => Promise<void>;
}

const PRESET_COLORS = [
  '#FF6384','#36A2EB','#FFCE56','#4BC0C0','#9966FF',
  '#FF9F40','#C9CBCF','#4CAF50','#8BC34A','#FF5722',
  '#795548','#607D8B','#E91E63','#9C27B0','#2196F3',
];

const PRESET_ICONS = [
  'FaBriefcase', 'FaStar', 'FaUtensils', 'FaCar', 'FaHome', 'FaFilm', 'FaShoppingBag', 'FaPills',
  'FaBox', 'FaCoffee', 'FaMusic', 'FaMobileAlt', 'FaGift', 'FaPlane', 'FaDumbbell', 'FaGamepad',
  'FaBook', 'FaLightbulb', 'FaWallet', 'FaPiggyBank'
];

interface FormState {
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({
  categories,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', type: 'expense', icon: 'FaBox', color: '#FF6384' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setForm({ name: '', type: 'expense', icon: 'FaBox', color: '#FF6384' });
    setErrors({});
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (cat: Category) => {
    setForm({ name: cat.name, type: cat.type, icon: cat.icon, color: cat.color });
    setEditingId(cat.id);
    setShowForm(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'กรุณากรอกชื่อหมวดหมู่';
    if (!form.icon) errs.icon = 'กรุณาเลือกไอคอน';
    if (!form.color) errs.color = 'กรุณาเลือกสี';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
      } else {
        await onCreate(form);
      }
      resetForm();
    } catch (err) {
      setErrors({ submit: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const renderCategoryGroup = (list: Category[], label: string) => (
    <div style={{ marginBottom: 24 }}>
      <div className="flex items-center gap-2 mb-12px">
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
        {list.map((cat) => (
          <div
            key={cat.id}
            className="glass-card flex items-center gap-3"
            style={{ padding: '12px 16px' }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: `${cat.color}20`,
                border: `1px solid ${cat.color}50`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                flexShrink: 0,
              }}
            >
              <IconRenderer iconName={cat.icon} size={20} color={cat.color} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{cat.name}</p>
              {cat.isDefault && (
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>หมวดหมู่เริ่มต้น</span>
              )}
            </div>
            {!cat.isDefault && (
              <div className="flex gap-1">
                <button
                  id={`edit-cat-${cat.id}`}
                  className="btn-ghost"
                  style={{ padding: '6px', border: 'none' }}
                  onClick={() => handleEdit(cat)}
                >
                  <FaPencilAlt size={14} />
                </button>
                <button
                  id={`delete-cat-${cat.id}`}
                  className="btn-ghost"
                  style={{ padding: '6px', border: 'none', color: 'var(--expense)' }}
                  onClick={() => setDeleteTarget(cat)}
                >
                  <FaTrash size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Add Button */}
      <div className="flex justify-end mb-4">
        <button id="add-category-btn" className="btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <FaPlus size={16} />
          เพิ่มหมวดหมู่
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-card animate-slide-up" style={{ padding: 24, marginBottom: 24 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              {editingId ? <FaPencilAlt size={18} /> : <FaPlus size={18} />}
              {editingId ? 'แก้ไขหมวดหมู่' : 'หมวดหมู่ใหม่'}
            </h3>
            <button className="btn-ghost" style={{ padding: '4px', border: 'none' }} onClick={resetForm}>
              <FaTimes size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
                ชื่อหมวดหมู่ <span style={{ color: 'var(--expense)' }}>*</span>
              </label>
              <input
                id="cat-name-input"
                className="input-field"
                placeholder="เช่น ค่าอาหาร, เงินเดือน..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <p style={{ color: 'var(--expense)', fontSize: '0.8rem', marginTop: 4 }}>{errors.name}</p>}
            </div>

            {/* Type */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>ประเภท</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['expense', 'income'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`toggle-btn flex items-center justify-center gap-2 ${form.type === t ? (t === 'income' ? 'active-income' : 'active-expense') : ''}`}
                    onClick={() => setForm({ ...form, type: t })}
                  >
                    {t === 'expense' ? <FaArrowDown size={16} /> : <FaArrowUp size={16} />}
                    {t === 'expense' ? 'รายจ่าย' : 'รายรับ'}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>ไอคอน</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PRESET_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setForm({ ...form, icon })}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      border: `2px solid ${form.icon === icon ? 'var(--accent)' : 'var(--border)'}`,
                      background: form.icon === icon ? 'var(--accent-light)' : 'transparent',
                      fontSize: '1.3rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconRenderer iconName={icon} size={20} color={form.icon === icon ? 'var(--accent)' : 'var(--text-secondary)'} />
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>สี</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, color })}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: color,
                      border: `3px solid ${form.color === color ? 'white' : 'transparent'}`,
                      cursor: 'pointer',
                      boxShadow: form.color === color ? `0 0 12px ${color}` : 'none',
                      transition: 'all 0.15s',
                    }}
                  />
                ))}
              </div>
            </div>

            {errors.submit && (
              <p style={{ color: 'var(--expense)', fontSize: '0.85rem', marginBottom: 12, textAlign: 'center' }}>
                {errors.submit}
              </p>
            )}

            <div className="flex gap-3">
              <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={resetForm}>ยกเลิก</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={submitting}>
                <FaSave size={16} />
                {submitting ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Lists */}
      {renderCategoryGroup(expenseCategories, 'หมวดหมู่รายจ่าย')}
      {renderCategoryGroup(incomeCategories, 'หมวดหมู่รายรับ')}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="ลบหมวดหมู่"
        message={`คุณต้องการลบหมวดหมู่ "${deleteTarget?.name}" หรือไม่? รายการที่ใช้หมวดหมู่นี้จะต้องอัปเดตใหม่`}
        confirmLabel="ลบหมวดหมู่"
        onConfirm={async () => {
          if (deleteTarget) await onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default CategoryManager;
