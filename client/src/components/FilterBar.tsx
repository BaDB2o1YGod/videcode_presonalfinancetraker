import React, { useState } from 'react';
import { FaSearch, FaFilter, FaTimes, FaChevronDown } from 'react-icons/fa';
import type { Category, TransactionType } from '../types';

interface FilterBarProps {
  categories: Category[];
  onFilterChange: (filter: {
    search: string;
    type: TransactionType | '';
    categoryId: string;
    startDate: string;
    endDate: string;
  }) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ categories, onFilterChange }) => {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<TransactionType | ''>('');
  const [categoryId, setCategoryId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expanded, setExpanded] = useState(false);

  const handleChange = (updates: Partial<{
    search: string; type: TransactionType | '';
    categoryId: string; startDate: string; endDate: string;
  }>) => {
    const merged = { search, type, categoryId, startDate, endDate, ...updates };
    if ('search' in updates) setSearch(updates.search!);
    if ('type' in updates) setType(updates.type!);
    if ('categoryId' in updates) setCategoryId(updates.categoryId!);
    if ('startDate' in updates) setStartDate(updates.startDate!);
    if ('endDate' in updates) setEndDate(updates.endDate!);
    onFilterChange(merged);
  };

  const reset = () => {
    setSearch(''); setType(''); setCategoryId(''); setStartDate(''); setEndDate('');
    onFilterChange({ search: '', type: '', categoryId: '', startDate: '', endDate: '' });
  };

  const hasFilter = !!(search || type || categoryId || startDate || endDate);

  return (
    <div className="glass-card" style={{ padding: '14px 16px' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <FaSearch size={15} color="var(--text-muted)" style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
          }} />
          <input
            id="filter-search"
            className="input-field"
            placeholder="ค้นหาจากบันทึกช่วยจำ..."
            value={search}
            onChange={(e) => handleChange({ search: e.target.value })}
            style={{ paddingLeft: 36 }}
          />
        </div>

        <button
          id="filter-toggle-btn"
          className="btn-ghost"
          style={{ whiteSpace: 'nowrap' }}
          onClick={() => setExpanded(!expanded)}
        >
          <FaFilter size={14} />
          กรอง
          <FaChevronDown size={13} style={{
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: '0.2s',
          }} />
        </button>

        {hasFilter && (
          <button id="filter-reset-btn" className="btn-ghost"
            style={{ padding: '8px 10px', color: 'var(--expense)', border: '1px solid var(--expense-border)' }}
            onClick={reset}
          >
            <FaTimes size={14} />
          </button>
        )}
      </div>

      {expanded && (
        <div style={{
          marginTop: 14,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 10,
        }} className="animate-fade-in">
          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, display: 'block', fontWeight: 500 }}>
              ประเภท
            </label>
            <select id="filter-type" className="input-field"
              value={type}
              onChange={(e) => handleChange({ type: e.target.value as TransactionType | '' })}
            >
              <option value="">ทั้งหมด</option>
              <option value="income">รายรับ</option>
              <option value="expense">รายจ่าย</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, display: 'block', fontWeight: 500 }}>
              หมวดหมู่
            </label>
            <select id="filter-category" className="input-field"
              value={categoryId}
              onChange={(e) => handleChange({ categoryId: e.target.value })}
            >
              <option value="">ทั้งหมด</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, display: 'block', fontWeight: 500 }}>
              จากวันที่
            </label>
            <input id="filter-start-date" type="date" className="input-field"
              value={startDate}
              onChange={(e) => handleChange({ startDate: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, display: 'block', fontWeight: 500 }}>
              ถึงวันที่
            </label>
            <input id="filter-end-date" type="date" className="input-field"
              value={endDate}
              onChange={(e) => handleChange({ endDate: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
