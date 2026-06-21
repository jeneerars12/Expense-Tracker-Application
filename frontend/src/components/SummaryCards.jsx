import { formatCurrency } from '../utils';

export default function SummaryCards({ transactions }) {
  const income = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  return (
    <div className="summary-grid">
      <div className="summary-card summary-card--income">
        <div className="summary-card__label">Income</div>
        <div className="summary-card__value">{formatCurrency(income)}</div>
      </div>
      <div className="summary-card summary-card--expense">
        <div className="summary-card__label">Expenses</div>
        <div className="summary-card__value">{formatCurrency(expense)}</div>
      </div>
      <div className="summary-card summary-card--balance">
        <div className="summary-card__label">Balance</div>
        <div className="summary-card__value">{formatCurrency(balance)}</div>
      </div>
    </div>
  );
}
