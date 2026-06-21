import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getCategoryBreakdown } from '../api';
import { CHART_COLORS } from '../constants';
import { formatCurrency } from '../utils';

export default function CategoryChart({ refreshKey }) {
  const [type, setType] = useState('expense');
  const [data, setData] = useState([]);

  useEffect(() => {
    getCategoryBreakdown(type).then(setData);
  }, [type, refreshKey]);

  return (
    <div className="panel">
      <div className="panel__header">
        <span className="panel__title">By Category</span>
        <div className="filter-pills">
          <button
            className={`filter-pill ${type === 'expense' ? 'filter-pill--active' : ''}`}
            onClick={() => setType('expense')}
          >
            Expense
          </button>
          <button
            className={`filter-pill ${type === 'income' ? 'filter-pill--active' : ''}`}
            onClick={() => setType('income')}
          >
            Income
          </button>
        </div>
      </div>
      {data.length ? (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="category" innerRadius={48} outerRadius={75} paddingAngle={2}>
              {data.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="var(--surface)" />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(value)}
              contentStyle={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }} />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="panel__empty">No {type} categories yet.</div>
      )}
    </div>
  );
}
