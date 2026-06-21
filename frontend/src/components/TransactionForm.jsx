import { useState } from 'react';
import { createTransaction, updateTransaction } from '../api';
import { CATEGORIES } from '../constants';
import { toInputDate } from '../utils';

const emptyForm = (type = 'expense') => ({
  type,
  amount: '',
  category: CATEGORIES[type][0],
  description: '',
  date: toInputDate(),
});

export default function TransactionForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial, amount: String(initial.amount), date: toInputDate(initial.date) }
      : emptyForm()
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const setType = (type) => {
    setForm((f) => ({ ...f, type, category: CATEGORIES[type][0] }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, amount };
      if (initial) {
        await updateTransaction(initial._id, payload);
      } else {
        await createTransaction(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">{initial ? 'Edit Transaction' : 'Add Transaction'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={form.type === 'income' ? 'active--income' : ''}
                onClick={() => setType('income')}
              >
                Income
              </button>
              <button
                type="button"
                className={form.type === 'expense' ? 'active--expense' : ''}
                onClick={() => setType('expense')}
              >
                Expense
              </button>
            </div>
          </div>

          <div className="form-row form-row--split">
            <div>
              <label htmlFor="amount">Amount</label>
              <input
                id="amount"
                name="amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="date">Date</label>
              <input id="date" name="date" type="date" value={form.date} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES[form.type].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <label htmlFor="description">Description (optional)</label>
            <input
              id="description"
              name="description"
              type="text"
              value={form.description}
              onChange={handleChange}
              placeholder="What was this for?"
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving…' : initial ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
