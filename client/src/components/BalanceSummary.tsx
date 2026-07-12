import React from 'react';
import { FaArrowUp, FaArrowDown, FaWallet, FaExclamationCircle } from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';

interface BalanceSummaryProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  period?: string;
}

const BalanceSummary: React.FC<BalanceSummaryProps> = ({
  totalIncome,
  totalExpense,
  balance,
  period = 'เดือนนี้',
}) => {
  const isNegative = balance < 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Main Balance Card */}
      <div className="balance-card animate-pulse-glow">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{
              background: 'white',
              borderRadius: 8,
              padding: 6,
              boxShadow: '0 1px 4px rgba(99,102,241,0.15)',
              display: 'flex',
            }}>
              <FaWallet size={16} color="var(--accent)" />
            </div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 500 }}>
              ยอดคงเหลือ ({period})
            </span>
          </div>

          <div style={{
            fontSize: '2.6rem',
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: 10,
            color: isNegative ? 'var(--expense)' : 'var(--income)',
          }}>
            {formatCurrency(balance)}
          </div>

          {isNegative && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--expense-bg)',
              border: '1px solid var(--expense-border)',
              borderRadius: 99,
              padding: '4px 14px',
              fontSize: '0.78rem',
              color: 'var(--expense)',
              fontWeight: 600,
            }}>
              <FaExclamationCircle size={13} />
              ยอดติดลบ — ระวังการใช้จ่าย
            </div>
          )}
        </div>
      </div>

      {/* Income & Expense Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Income */}
        <div className="glass-card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{
              background: 'var(--income-bg)',
              border: '1px solid var(--income-border)',
              borderRadius: 8,
              padding: 6,
              display: 'flex',
            }}>
              <FaArrowUp size={15} color="var(--income)" />
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              รายรับ
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--income)' }}>
            {formatCurrency(totalIncome)}
          </div>
        </div>

        {/* Expense */}
        <div className="glass-card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{
              background: 'var(--expense-bg)',
              border: '1px solid var(--expense-border)',
              borderRadius: 8,
              padding: 6,
              display: 'flex',
            }}>
              <FaArrowDown size={15} color="var(--expense)" />
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              รายจ่าย
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--expense)' }}>
            {formatCurrency(totalExpense)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceSummary;
