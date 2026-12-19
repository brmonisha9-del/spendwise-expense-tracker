import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';

export default function BudgetPanel({ month, totalExpenses, budget, onSaveBudget }) {
  const [inputLimit, setInputLimit] = useState(budget?.limit ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInputLimit(budget?.limit ?? '');
    setError('');
  }, [budget?.limit, month]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(inputLimit);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a positive budget amount.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSaveBudget(numeric);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const hasBudget = budget?.limit !== null && budget?.limit !== undefined;
  const usedPercent = budget?.usedPercent ?? 0;
  const barWidth = Math.min(usedPercent, 100);
  const status = budget?.status || 'unset';

  const barColor =
    status === 'exceeded'
      ? 'bg-rose-500'
      : status === 'warning'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Budget — {formatMonthLabel(month)}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Set a spending target to get automatic warnings at 80% and 100%.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-start gap-2">
          <div>
            <label htmlFor="budget-limit" className="sr-only">
              Monthly budget limit
            </label>
            <input
              id="budget-limit"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="e.g. 25000"
              value={inputLimit}
              onChange={(e) => setInputLimit(e.target.value)}
              className="w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving...' : hasBudget ? 'Update Budget' : 'Set Budget'}
          </button>
        </form>
      </div>

      {hasBudget && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">
              {formatCurrency(totalExpenses)} spent of {formatCurrency(budget.limit)}
            </span>
            <span className="font-semibold text-slate-900">{usedPercent}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>

          {status === 'exceeded' && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                You exceeded your monthly budget by{' '}
                <strong>{formatCurrency(Math.abs(budget.remaining))}</strong>.
              </span>
            </div>
          )}

          {status === 'warning' && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Heads up: you have used <strong>{usedPercent}%</strong> of your monthly
                budget. {formatCurrency(budget.remaining)} left.
              </span>
            </div>
          )}

          {status === 'safe' && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                You are on track with <strong>{formatCurrency(budget.remaining)}</strong>{' '}
                remaining this month.
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
