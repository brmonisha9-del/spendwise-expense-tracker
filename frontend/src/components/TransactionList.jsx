import { useState } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { ALL_CATEGORIES, CATEGORIES } from '../constants/categories';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function TransactionList({
  transactions,
  loading,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const categoryOptions =
    filters.type === 'income'
      ? CATEGORIES.income
      : filters.type === 'expense'
      ? CATEGORIES.expense
      : ALL_CATEGORIES;

  const handleTypeFilterChange = (nextType) => {
    const allowed =
      nextType === 'income'
        ? CATEGORIES.income
        : nextType === 'expense'
        ? CATEGORIES.expense
        : ALL_CATEGORIES;
    onFilterChange({
      type: nextType,
      category:
        filters.category === 'all' || allowed.includes(filters.category)
          ? filters.category
          : 'all',
    });
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.sort !== 'newest';

  const handleClearFilters = () => {
    onFilterChange({
      search: '',
      type: 'all',
      category: 'all',
      sort: 'newest',
    });
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Transactions</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {transactions.length}{' '}
            {transactions.length === 1 ? 'record' : 'records'} found
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="self-start rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:self-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Search title or note..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            aria-label="Search transactions"
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={filters.type}
          onChange={(e) => handleTypeFilterChange(e.target.value)}
          aria-label="Filter by type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="all">All types</option>
          <option value="expense">Expenses only</option>
          <option value="income">Income only</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => onFilterChange({ category: e.target.value })}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="all">All categories</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => onFilterChange({ sort: e.target.value })}
          aria-label="Sort transactions"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="highest">Highest amount</option>
          <option value="lowest">Lowest amount</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">No transactions match</p>
          <p className="mt-1 text-xs text-slate-500">
            Add a transaction or adjust your month and filter selections.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th className="py-2.5 pr-3">Title</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                const confirming = confirmDeleteId === tx._id;

                return (
                  <tr key={tx._id} className="transition hover:bg-slate-50">
                    <td className="py-3 pr-3 align-top">
                      <p className="font-medium text-slate-900">{tx.title}</p>
                      {tx.note && (
                        <p className="mt-0.5 text-xs text-slate-500">{tx.note}</p>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-top whitespace-nowrap text-slate-600">
                      {formatDate(tx.date)}
                    </td>
                    <td
                      className={`px-3 py-3 text-right align-top font-semibold whitespace-nowrap ${
                        isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3 pl-3 text-right align-top whitespace-nowrap">
                      {confirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(tx._id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={`Edit ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tx._id)}
                            aria-label={`Delete ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
