import React, { useState, useEffect } from 'react';
import { FaTimes, FaSave, FaPencilAlt, FaPlus, FaArrowDown, FaArrowUp } from 'react-icons/fa';
import type { Category, TransactionFormData, TransactionType } from '../types';
import { IconRenderer } from './IconRenderer';

interface TransactionFormProps {
  categories: Category[];
  initialData?: Partial<TransactionFormData>;
  onSubmit: (data: TransactionFormData) => Promise<void>;
  onClose: () => void;
  isEditing?: boolean;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  categories,
  initialData,
  onSubmit,
  onClose,
  isEditing = false,
}) => {
  const today = new Date().toISOString().split('T')[0];

  const [type, setType] = useState<TransactionType>(initialData?.type ?? 'expense');
  const [amount, setAmount] = useState<string>(initialData?.amount ? String(initialData.amount) : '');
  const [categoryId, setCategoryId] = useState<string>(initialData?.categoryId ?? '');
  const [date, setDate] = useState<string>(initialData?.date ? initialData.date.split('T')[0] : today);
  const [note, setNote] = useState<string>(initialData?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    const validCat = filteredCategories.find((c) => c.id === categoryId);
    if (!validCat) setCategoryId('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const validate = () => {
    const errs: Record<string, string> = {};
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) errs.amount = 'กรุณากรอกจำนวนเงินที่มากกว่า 0';
    if (!categoryId) errs.category = 'กรุณาเลือกหมวดหมู่';
    if (!date) errs.date = 'กรุณาเลือกวันที่';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({ type, amount: parseFloat(amount), categoryId, date: new Date(date).toISOString(), note: note || undefined });
      onClose();
    } catch (err: unknown) {
      setErrors({ submit: err instanceof Error ? err.message : 'เกิดข้อผิดพลาด' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-card" style={{ padding: '26px', maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            {isEditing ? <FaPencilAlt size={18} /> : <FaPlus size={18} />}
            {isEditing ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
          </h2>
          <button id="form-close-btn" className="btn-ghost" style={{ padding: '5px', border: 'none' }} onClick={onClose}>
            <FaTimes size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type Toggle */}
          <div style={{
            display: 'flex', gap: 8,
            background: '#f8fafc', borderRadius: 10,
            padding: 4, marginBottom: 20,
          }}>
            <button type="button" id="toggle-expense"
              className={`toggle-btn flex items-center justify-center gap-2 ${type === 'expense' ? 'active-expense' : ''}`}
              onClick={() => setType('expense')}
            ><FaArrowDown size={16} /> รายจ่าย</button>
            <button type="button" id="toggle-income"
              className={`toggle-btn flex items-center justify-center gap-2 ${type === 'income' ? 'active-income' : ''}`}
              onClick={() => setType('income')}
            ><FaArrowUp size={16} /> รายรับ</button>
          </div>

          {/* Amount */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 500 }}>
              จำนวนเงิน (บาท) <span style={{ color: 'var(--expense)' }}>*</span>
            </label>
            <input id="amount-input" type="number" className="input-field"
              placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
              min="0.01" step="0.01" />
            {errors.amount && <p style={{ color: 'var(--expense)', fontSize: '0.78rem', marginTop: 4 }}>{errors.amount}</p>}
          </div>

          {/* Category Grid */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 500 }}>
              หมวดหมู่ <span style={{ color: 'var(--expense)' }}>*</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
              {filteredCategories.map((cat) => (
                <button key={cat.id} type="button" id={`cat-btn-${cat.id}`}
                  onClick={() => setCategoryId(cat.id)}
                  style={{
                    background: categoryId === cat.id ? `${cat.color}15` : '#f8fafc',
                    border: `1.5px solid ${categoryId === cat.id ? cat.color : '#e2e8f0'}`,
                    borderRadius: 10, padding: '8px 4px',
                    cursor: 'pointer',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 4,
                    transition: 'all 0.18s',
                  }}
                >
                  <span style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
                    <IconRenderer iconName={cat.icon} size={24} color={categoryId === cat.id ? cat.color : '#94a3b8'} />
                  </span>
                  <span style={{
                    fontSize: '0.68rem',
                    color: categoryId === cat.id ? 'var(--text-primary)' : 'var(--text-muted)',
                    textAlign: 'center', lineHeight: 1.2, fontWeight: categoryId === cat.id ? 600 : 400,
                  }}>
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
            {errors.category && <p style={{ color: 'var(--expense)', fontSize: '0.78rem', marginTop: 4 }}>{errors.category}</p>}
          </div>

          {/* Date */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 500 }}>
              วันที่ <span style={{ color: 'var(--expense)' }}>*</span>
            </label>
            <input id="date-input" type="date" className="input-field"
              value={date} onChange={(e) => setDate(e.target.value)} />
            {errors.date && <p style={{ color: 'var(--expense)', fontSize: '0.78rem', marginTop: 4 }}>{errors.date}</p>}
          </div>

          {/* Note */}
          <div style={{ marginBottom: 22 }}>
            <label style={{ display: 'block', fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 500 }}>
              บันทึกช่วยจำ
            </label>
            <textarea id="note-input" className="input-field"
              placeholder="เพิ่มโน้ตสั้นๆ (ไม่บังคับ)"
              value={note} onChange={(e) => setNote(e.target.value)}
              rows={2} style={{ resize: 'vertical' }}
            />
          </div>

          {errors.submit && (
            <p style={{ color: 'var(--expense)', fontSize: '0.82rem', marginBottom: 12, textAlign: 'center' }}>
              {errors.submit}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" id="form-cancel-btn" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>
              ยกเลิก
            </button>
            <button type="submit" id="form-submit-btn" className="btn-primary" style={{ flex: 2 }} disabled={submitting}>
              <FaSave size={15} />
              {submitting ? 'กำลังบันทึก...' : isEditing ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
