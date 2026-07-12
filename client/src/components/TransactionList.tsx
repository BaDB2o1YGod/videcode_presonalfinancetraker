import React from 'react';
import { FaPencilAlt, FaTrash } from 'react-icons/fa';
import type { Transaction } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { IconRenderer } from './IconRenderer';
import { format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  emptyMessage?: string;
}

const groupByDate = (transactions: Transaction[]): Record<string, Transaction[]> => {
  return transactions.reduce((groups, tx) => {
    const dateKey = tx.date.split('T')[0];
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(tx);
    return groups;
  }, {} as Record<string, Transaction[]>);
};

const formatDateHeader = (dateStr: string): string => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dateStr === today) return 'วันนี้';
    if (dateStr === yesterday) return 'เมื่อวาน';
    return format(parseISO(dateStr), 'd MMMM yyyy', { locale: th });
  } catch { return dateStr; }
};

const TransactionList: React.FC<TransactionListProps> = ({
  transactions, onEdit, onDelete,
  emptyMessage = 'ไม่มีรายการในช่วงเวลานี้',
}) => {
  if (transactions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: '#f1f5f9', margin: '0 auto 14px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.8rem',
        }}>📝</div>
        <p style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>{emptyMessage}</p>
        <p style={{ fontSize: '0.82rem' }}>กดปุ่ม + เพิ่มรายการเพื่อเริ่มต้น</p>
      </div>
    );
  }

  const grouped = groupByDate(transactions);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {sortedDates.map((dateKey) => {
        const dayTx = grouped[dateKey];
        const dayNet = dayTx.reduce((s, tx) => tx.type === 'income' ? s + tx.amount : s - tx.amount, 0);

        return (
          <div key={dateKey}>
            {/* Date Header */}
            <div style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', marginBottom: 8, padding: '0 2px',
            }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {formatDateHeader(dateKey)}
              </span>
              <span style={{
                fontSize: '0.78rem', fontWeight: 700,
                color: dayNet >= 0 ? 'var(--income)' : 'var(--expense)',
              }}>
                {dayNet >= 0 ? '+' : ''}{formatCurrency(Math.abs(dayNet))}
              </span>
            </div>

            {/* Items */}
            <div className="glass-card" style={{ overflow: 'hidden' }}>
              {dayTx.map((tx, idx) => (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 16px',
                    borderBottom: idx < dayTx.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = '#fafafa'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
                >
                  {/* Icon */}
                  <div style={{
                    width: 40, height: 40, borderRadius: 11,
                    background: `${tx.category.color}15`,
                    border: `1px solid ${tx.category.color}30`,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0,
                  }}>
                    <IconRenderer iconName={tx.category.icon} size={18} color={tx.category.color} />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 2 }}>
                      {tx.category.name}
                    </p>
                    {tx.note && (
                      <p style={{
                        fontSize: '0.75rem', color: 'var(--text-muted)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {tx.note}
                      </p>
                    )}
                  </div>

                  {/* Amount */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{
                      fontWeight: 700, fontSize: '0.92rem',
                      color: tx.type === 'income' ? 'var(--income)' : 'var(--expense)',
                    }}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button
                      id={`edit-tx-${tx.id}`}
                      className="btn-ghost"
                      style={{ padding: '5px', border: 'none' }}
                      onClick={() => onEdit(tx)}
                    >
                      <FaPencilAlt size={13} />
                    </button>
                    <button
                      id={`delete-tx-${tx.id}`}
                      className="btn-ghost"
                      style={{ padding: '5px', border: 'none', color: 'var(--expense)' }}
                      onClick={() => onDelete(tx)}
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TransactionList;
