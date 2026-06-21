import { useMemo, useState } from 'react';
import { CATEGORIES, CHART_COLORS } from '../constants';
import { formatCurrency, formatDate } from '../utils';

const categoryColor = (category) => {
  const all = [...CATEGORIES.income, ...CATEGORIES.expense];
  const idx = all.indexOf(category);
  return CHART_COLORS[idx % CHART_COLORS.length] || CHART_COLORS[0];
};

export default function TransactionList({ transactions, onEdit, onDelete }) {
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');

  const categoryOptions = useMemo(() => {
    if (type === 'income') return CATEGORIES.income;
    if (type === 'expense') return CATEGORIES.expense;
    return [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];
  }, [type]);

  const filtered = transactions.filter((t) => {
    if (type !== 'all' && t.type !== type) return false;
    if (category !== 'all' && t.category !== category) return false;
    return true;
  });

  const handleTypeChange = (next) => {
    setType(next);
    setCategory('all');
  };

  return (
    <div>
      <div className="filters">
        <div className="filter-pills">
          {['all', 'income', 'expense'].map((t) => (
            <button
              key={t}
              className={`filter-pill ${type === t ? 'filter-pill--active' : ''}`}
              onClick={() => handleTypeChange(t)}
            >
              {t === 'all' ? 'All' : t === 'income' ? 'Income' : 'Expense'}
            </button>
          ))}
        </div>
        <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="ledger">
        <div className="ledger-row ledger-row--head">
          <span>Date</span>
          <span>Category</span>
          <span>Description</span>
          <span>Amount</span>
          <span></span>
        </div>

        {filtered.length === 0 ? (
          <div className="ledger-empty">
            <div className="ledger-empty__title">No transactions here</div>
            <div>Try a different filter, or add your first entry.</div>
          </div>
        ) : (
          filtered.map((t) => (
            <div className="ledger-row" key={t._id}>
              <span className="ledger-row__date">{formatDate(t.date)}</span>
              <span className="ledger-row__category">
                <span
                  className="ledger-row__category-tag"
                  style={{ background: categoryColor(t.category) }}
                />
                {t.category}
              </span>
              <span className="ledger-row__desc">{t.description || '—'}</span>
              <span className={`ledger-row__amount ledger-row__amount--${t.type}`}>
                {t.type === 'income' ? '+' : '−'} {formatCurrency(t.amount)}
              </span>
              <span className="ledger-row__actions">
                <button className="icon-btn" onClick={() => onEdit(t)} aria-label="Edit">
                  Edit
                </button>
                <button className="icon-btn" onClick={() => onDelete(t._id)} aria-label="Delete">
                  Delete
                </button>
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
