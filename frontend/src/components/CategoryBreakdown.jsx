import { CATEGORY_BAR_COLORS } from '../constants/categories';
import { formatCurrency } from '../utils/formatters';

export default function CategoryBreakdown({ breakdown = [] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">Spending by Category</h2>
      <p className="mt-0.5 text-sm text-slate-500">
        Monthly expense share across categories.
      </p>

      {breakdown.length === 0 ? (
        <p className="mt-5 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No expenses recorded for this month yet.
        </p>
      ) : (
        <ul className="mt-4 space-y-3.5">
          {breakdown.map((item) => {
            const barClass = CATEGORY_BAR_COLORS[item.category] || 'bg-slate-500';
            return (
              <li key={item.category}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.category}</span>
                  <span className="text-slate-600">
                    {formatCurrency(item.total)}{' '}
                    <span className="text-xs text-slate-400">({item.percentage}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
