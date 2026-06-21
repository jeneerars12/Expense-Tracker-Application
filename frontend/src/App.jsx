import { useEffect, useState } from 'react';
import SummaryCards from './components/SummaryCards';
import MonthlyChart from './components/MonthlyChart';
import CategoryChart from './components/CategoryChart';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import { getTransactions, deleteTransaction } from './api';

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // transaction object, or 'new', or null
  const [refreshKey, setRefreshKey] = useState(0);

  const loadTransactions = () => {
    setLoading(true);
    getTransactions()
      .then(setTransactions)
      .finally(() => setLoading(false));
  };

  useEffect(loadTransactions, []);

  const handleSaved = () => {
    setEditing(null);
    loadTransactions();
    setRefreshKey((k) => k + 1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    loadTransactions();
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <div className="app-header__brand">
            <span className="app-header__brand-mark" />
            <h1>Ledger</h1>
          </div>
          <div className="app-header__sub">expense tracker</div>
        </div>
        <button className="btn btn--primary" onClick={() => setEditing('new')}>
          + Add Transaction
        </button>
      </header>

      {!loading && <SummaryCards transactions={transactions} />}

      <div className="panel-grid">
        <MonthlyChart refreshKey={refreshKey} />
        <CategoryChart refreshKey={refreshKey} />
      </div>

      {!loading && (
        <TransactionList
          transactions={transactions}
          onEdit={(t) => setEditing(t)}
          onDelete={handleDelete}
        />
      )}

      {editing && (
        <TransactionForm
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
