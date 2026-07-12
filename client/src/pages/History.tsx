import React, { useState, useMemo } from 'react';
import { FaDownload, FaHistory } from 'react-icons/fa';
import TransactionList from '../components/TransactionList';
import FilterBar from '../components/FilterBar';
import TransactionForm from '../components/TransactionForm';
import ConfirmModal from '../components/ConfirmModal';
import { useTransactions } from '../hooks/useTransactions';
import { useCategories } from '../hooks/useCategories';
import type { Transaction, TransactionFormData, TransactionType } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { calculateBalance } from '../utils/calculateBalance';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

const History: React.FC = () => {
  const [filter, setFilter] = useState({
    search: '',
    type: '' as TransactionType | '',
    categoryId: '',
    startDate: '',
    endDate: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const apiFilter = useMemo(() => ({
    type: filter.type || undefined,
    categoryId: filter.categoryId || undefined,
    startDate: filter.startDate ? new Date(filter.startDate).toISOString() : undefined,
    endDate: filter.endDate ? new Date(filter.endDate + 'T23:59:59').toISOString() : undefined,
    search: filter.search || undefined,
  }), [filter]);

  const {
    transactions,
    loading,
    updateTransaction,
    deleteTransaction,
  } = useTransactions(apiFilter);

  const { categories } = useCategories();

  const { totalIncome, totalExpense, balance } = useMemo(
    () => calculateBalance(transactions),
    [transactions]
  );

  const handleFormSubmit = async (data: TransactionFormData) => {
    if (editingTx) {
      await updateTransaction(editingTx.id, data);
    }
  };

  const handleDelete = async () => {
    if (deletingTx) {
      await deleteTransaction(deletingTx.id);
      setDeletingTx(null);
    }
  };

  // FR-6.1: Export CSV
  const exportCSV = () => {
    if (transactions.length === 0) return;
    const headers = ['วันที่', 'ประเภท', 'หมวดหมู่', 'จำนวนเงิน (บาท)', 'บันทึก'];
    const rows = transactions.map((tx) => [
      format(new Date(tx.date), 'd/M/yyyy', { locale: th }),
      tx.type === 'income' ? 'รายรับ' : 'รายจ่าย',
      tx.category.name,
      (tx.amount / 100).toFixed(2),
      tx.note ?? '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }} className="gradient-text">
            <FaHistory size={28} /> ประวัติรายการ
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
            รายการทั้งหมด {transactions.length} รายการ
          </p>
        </div>
        <button
          id="export-csv-btn"
          className="btn-ghost"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          onClick={exportCSV}
          disabled={transactions.length === 0}
        >
          <FaDownload size={16} />
          Export CSV
        </button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {[
          { label: 'รายรับ', value: totalIncome, color: 'var(--income)', prefix: '+' },
          { label: 'รายจ่าย', value: totalExpense, color: 'var(--expense)', prefix: '-' },
          { label: 'คงเหลือ', value: balance, color: balance >= 0 ? 'var(--income)' : 'var(--expense)', prefix: balance >= 0 ? '' : '' },
        ].map((item) => (
          <div key={item.label} className="glass-card" style={{ padding: '14px 18px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</p>
            <p style={{ fontWeight: 700, color: item.color, fontSize: '1rem' }}>
              {item.prefix}{formatCurrency(Math.abs(item.value))}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div style={{ marginBottom: 20 }}>
        <FilterBar categories={categories} onFilterChange={setFilter} />
      </div>

      {/* Transaction List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          กำลังโหลด...
        </div>
      ) : (
        <TransactionList
          transactions={transactions}
          onEdit={(tx) => { setEditingTx(tx); setShowForm(true); }}
          onDelete={setDeletingTx}
          emptyMessage="ไม่มีรายการที่ตรงกับเงื่อนไขการค้นหา"
        />
      )}

      {/* Edit Form Modal */}
      {showForm && editingTx && (
        <TransactionForm
          categories={categories}
          initialData={{
            type: editingTx.type,
            amount: editingTx.amount / 100,
            categoryId: editingTx.categoryId,
            date: editingTx.date,
            note: editingTx.note,
          }}
          onSubmit={handleFormSubmit}
          onClose={() => { setShowForm(false); setEditingTx(null); }}
          isEditing
        />
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!deletingTx}
        title="ลบรายการ"
        message="คุณต้องการลบรายการนี้หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ลบรายการ"
        onConfirm={handleDelete}
        onCancel={() => setDeletingTx(null)}
      />
    </div>
  );
};

export default History;
