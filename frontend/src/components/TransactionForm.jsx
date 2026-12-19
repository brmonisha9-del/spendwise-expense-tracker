import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { toDateInputValue } from '../utils/formatters';

function getInitialFormState() {
  return {
    title: '',
    amount: '',
    type: 'expense',
    category: CATEGORIES.expense[0],
    date: toDateInputValue(),
    note: '',
  };
}

export default function TransactionForm({
  editingTransaction,
  onSave,
  onCancelEdit,
}) {
  const [form, setForm] = useState(getInitialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        title: editingTransaction.title || '',
        amount: editingTransaction.amount ?? '',
        type: editingTransaction.type || 'expense',
        category: editingTransaction.category || CATEGORIES.expense[0],
        date: toDateInputValue(editingTransaction.date),
        note: editingTransaction.note || '',
      });
    } else {
      setForm(getInitialFormState());
    }
    setErrors({});
  }, [editingTransaction]);

  const handleTypeChange = (nextType) => {
    const allowed = CATEGORIES[nextType];
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: allowed.includes(prev.category) ? prev.category : allowed[0],
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (form.title.trim().length > 80) {
      nextErrors.title = 'Title cannot exceed 80 characters.';
    }

    const numericAmount = Number(form.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a valid positive amount.';
    }

    if (!form.date) {
      nextErrors.date = 'Select a transaction date.';
    }

    if (form.note.trim().length > 250) {
      nextErrors.note = 'Note cannot exceed 250 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSave(
        {
          title: form.title.trim(),
          amount: Number(form.amount),
          type: form.type,
          category: form.category,
          date: form.date,
          note: form.note.trim(),
        },
        editingTransaction?._id || null
      );
      if (!editingTransaction) {
        setForm(getInitialFormState());
      }
      setErrors({});
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const categories = CATEGORIES[form.type];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Record an income or expense entry.
          </p>
        </div>
        {editingTransaction && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
          {['expense', 'income'].map((typeOption) => {
            const active = form.type === typeOption;
            return (
              <button
                key={typeOption}
                type="button"
                onClick={() => handleTypeChange(typeOption)}
                className={`rounded-md py-2 text-sm font-medium capitalize transition ${
                  active
                    ? typeOption === 'expense'
                      ? 'bg-white text-rose-600 shadow-xs'
                      : 'bg-white text-emerald-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {typeOption}
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="tx-title" className="mb-1 block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="tx-title"
            type="text"
            placeholder={form.type === 'expense' ? 'e.g. Grocery shopping' : 'e.g. Monthly salary'}
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tx-amount" className="mb-1 block text-sm font-medium text-slate-700">
              Amount (INR)
            </label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
          </div>

          <div>
            <label htmlFor="tx-date" className="mb-1 block text-sm font-medium text-slate-700">
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="tx-category" className="mb-1 block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="tx-category"
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tx-note" className="mb-1 block text-sm font-medium text-slate-700">
            Note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="tx-note"
            rows="2"
            placeholder="Add a short detail..."
            value={form.note}
            onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {errors.note && <p className="mt-1 text-xs text-rose-600">{errors.note}</p>}
        </div>

        {errors.form && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {editingTransaction ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Updating...' : 'Save Changes'}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Adding...' : 'Add Transaction'}
            </>
          )}
        </button>
      </form>
    </section>
  );
}
