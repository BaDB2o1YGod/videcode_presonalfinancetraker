import React from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { PieChartData } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { FaCrown } from 'react-icons/fa';

interface PieChartProps {
  data: PieChartData[];
  title?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: PieChartData }>;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const entry = payload[0].payload;
    return (
      <div style={{
        background: 'white',
        border: `1.5px solid ${entry.color}40`,
        borderRadius: 12,
        padding: '12px 16px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      }}>
        <p style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 4, fontSize: '0.9rem' }}>
          {entry.name}
        </p>
        <p style={{ color: entry.color, fontWeight: 700, fontSize: '1.05rem' }}>
          {formatCurrency(entry.value)}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          {entry.percentage}% ของรายจ่ายทั้งหมด
        </p>
      </div>
    );
  }
  return null;
};

interface CustomLegendProps {
  payload?: Array<{ value: string; color: string; payload: PieChartData }>;
  topCategory?: string;
}

const CustomLegend: React.FC<CustomLegendProps> = ({ payload, topCategory }) => {
  if (!payload) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, paddingTop: 8 }}>
      {payload.map((entry) => (
        <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 9, height: 9, borderRadius: '50%',
            background: entry.color, flexShrink: 0,
          }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', flex: 1 }}>
            {entry.value}
          </span>
          {entry.value === topCategory && <FaCrown size={12} color="#d97706" />}
          <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600 }}>
            {entry.payload.percentage}%
          </span>
        </div>
      ))}
    </div>
  );
};

const PieChart: React.FC<PieChartProps> = ({ data, title = 'สรุปรายจ่ายตามหมวดหมู่' }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', color: 'var(--text-muted)', gap: 10,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: '#f1f5f9', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '1.8rem',
        }}>📊</div>
        <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>ไม่มีข้อมูลในช่วงเวลาที่เลือก</p>
        <p style={{ fontSize: '0.8rem' }}>ลองเพิ่มรายการหรือเปลี่ยนช่วงเวลา</p>
      </div>
    );
  }

  const topCategory = data.reduce((max, item) => (item.value > max.value ? item : max), data[0]);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
          {title}
        </h3>
      </div>

      {/* Top Spending Badge (FR-4.5) */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        background: 'var(--gold-bg)',
        border: '1px solid rgba(217,119,6,0.2)',
        borderRadius: 99, padding: '3px 12px',
        fontSize: '0.75rem', color: 'var(--gold)', fontWeight: 600,
        marginBottom: 16,
      }}>
        <FaCrown size={11} />
        สูงสุด: {topCategory.name} · {formatCurrency(topCategory.value)}
      </div>

      <div style={{ width: '100%', height: 260, position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={data} cx="50%" cy="50%"
              innerRadius={58} outerRadius={100}
              paddingAngle={3} dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="white"
                  strokeWidth={2}
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              content={<CustomLegend topCategory={topCategory.name} />}
              layout="vertical" align="right" verticalAlign="middle"
            />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PieChart;
