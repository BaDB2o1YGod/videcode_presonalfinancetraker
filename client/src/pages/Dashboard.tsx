import React, { useState, useMemo } from 'react';
import { FaPlus, FaSyncAlt, FaThLarge } from 'react-icons/fa';
import BalanceSummary from '../components/BalanceSummary';
import PieChart from '../components/PieChart';
import TransactionList from '../components/TransactionList';
import TransactionForm from '../components/TransactionForm';
import ConfirmModal from '../components/ConfirmModal';
import { useTransactions } from '../hooks/useTransactions';
import { useCategories } from '../hooks/useCategories';
import { calculateBalance, calculateCategoryTotals, getDateRange } from '../utils/calculateBalance';
import type { Transaction, TransactionFormData, TransactionType } from '../types';

const PERIOD_OPTIONS = [
  { value: 'today',      label: 'วันนี้' },
  { value: 'this_month', label: 'เดือนนี้' },
  { value: 'last_month', label: 'เดือนก่อน' },
  { value: 'this_year',  label: 'ปีนี้' },
];

const Dashboard: React.FC = () => {
  const [period, setPeriod] = useState('this_month');
  const [chartType, setChartType] = useState<TransactionType>('expense');
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const { startDate, endDate } = useMemo(() => getDateRange(period), [period]);
  const { transactions, loading, createTransaction, updateTransaction, deleteTransaction, refresh } =
    useTransactions({ startDate, endDate });
  const { categories } = useCategories();

  const { totalIncome, totalExpense, balance } = useMemo(() => calculateBalance(transactions), [transactions]);
  const pieData = useMemo(() => calculateCategoryTotals(transactions, chartType), [transactions, chartType]);
  const periodLabel = PERIOD_OPTIONS.find((p) => p.value === period)?.label ?? period;

  const handleFormSubmit = async (data: TransactionFormData) => {
    if (editingTx) await updateTransaction(editingTx.id, data);
    else await createTransaction(data);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '28px 24px', maxWidth: 1100, margin: '0 auto' }}>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FaThLarge size={26} color="var(--accent)" /> แดชบอร์ด
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            ภาพรวมการเงินของคุณ
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button id="refresh-btn" className="btn-ghost" onClick={refresh} style={{ padding: '8px 12px' }}>
            <FaSyncAlt size={15} />
          </button>
          <button
            id="add-transaction-btn"
            className="btn-primary"
            onClick={() => { setEditingTx(null); setShowForm(true); }}
          >
            <FaPlus size={17} />
            เพิ่มรายการ
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            id={`period-${opt.value}`}
            onClick={() => setPeriod(opt.value)}
            style={{
              padding: '6px 18px',
              borderRadius: 99,
              border: `1.5px solid ${period === opt.value ? 'var(--accent)' : 'var(--border)'}`,
              background: period === opt.value ? 'var(--accent-bg)' : 'white',
              color: period === opt.value ? 'var(--accent-hover)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              transition: 'all 0.18s',
              fontFamily: 'inherit',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>กำลังโหลด...</div>
          ) : (
            <BalanceSummary
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              balance={balance}
              period={periodLabel}
            />
          )}

          {/* Pie Chart */}
          <div className="glass-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <button
                className={`toggle-btn ${chartType === 'income' ? 'active-income' : ''}`}
                onClick={() => setChartType('income')}
              >
                รายรับ
              </button>
              <button
                className={`toggle-btn ${chartType === 'expense' ? 'active-expense' : ''}`}
                onClick={() => setChartType('expense')}
              >
                รายจ่าย
              </button>
            </div>
            <PieChart data={pieData} title={chartType === 'expense' ? `รายจ่ายตามหมวดหมู่ (${periodLabel})` : `รายรับตามหมวดหมู่ (${periodLabel})`} />
          </div>
        </div>

        {/* Right Column */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
              รายการล่าสุด
            </h2>
            <span style={{
              fontSize: '0.78rem',
              background: '#f1f5f9',
              color: 'var(--text-secondary)',
              padding: '3px 10px',
              borderRadius: 99,
              fontWeight: 600,
            }}>
              {transactions.length} รายการ
            </span>
          </div>

          {loading ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>กำลังโหลด...</div>
          ) : (
            <TransactionList
              transactions={transactions.slice(0, 20)}
              onEdit={(tx) => { setEditingTx(tx); setShowForm(true); }}
              onDelete={setDeletingTx}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {showForm && (
        <TransactionForm
          categories={categories}
          initialData={editingTx ? {
            type: editingTx.type,
            amount: editingTx.amount / 100,
            categoryId: editingTx.categoryId,
            date: editingTx.date,
            note: editingTx.note,
          } : undefined}
          onSubmit={handleFormSubmit}
          onClose={() => { setShowForm(false); setEditingTx(null); }}
          isEditing={!!editingTx}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingTx}
        title="ลบรายการ"
        message="คุณต้องการลบรายการนี้หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ลบรายการ"
        onConfirm={async () => { if (deletingTx) { await deleteTransaction(deletingTx.id); setDeletingTx(null); } }}
        onCancel={() => setDeletingTx(null)}
      />
    </div>
  );
};

export default Dashboard;
