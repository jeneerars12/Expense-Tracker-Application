import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getMonthlySummary } from '../api';
import { MONTH_LABELS } from '../constants';
import { formatCurrency } from '../utils';

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = [currentYear, currentYear - 1, currentYear - 2];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 6,
        padding: '8px 12px',
        fontSize: 12,
      }}
    >
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </div>
      ))}
    </div>
  );
}

export default function MonthlyChart({ refreshKey }) {
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState([]);

  useEffect(() => {
    getMonthlySummary(year).then((res) => {
      setData(res.months.map((m) => ({ ...m, label: MONTH_LABELS[m.month - 1] })));
    });
  }, [year, refreshKey]);

  const hasData = data.some((m) => m.income || m.expense);

  return (
    <div className="panel">
      <div className="panel__header">
        <span className="panel__title">Monthly Summary</span>
        <select className="panel__year-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {YEAR_OPTIONS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barGap={2}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
            <Bar dataKey="income" name="Income" fill="var(--income)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill="var(--expense)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="panel__empty">No transactions in {year} yet.</div>
      )}
    </div>
  );
}
