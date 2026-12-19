import { useCallback, useEffect, useState } from 'react';
import { Wallet } from 'lucide-react';
import {
  createTransaction,
  deleteTransaction,
  fetchSummary,
  fetchTransactions,
  getErrorMessage,
  saveBudget,
  updateTransaction,
} from './api/client';
import BudgetPanel from './components/BudgetPanel';
import CategoryBreakdown from './components/CategoryBreakdown';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import { getCurrentMonth } from './utils/formatters';

export default function App() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    search: '',
    sort: 'newest',
  });
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingTx, setEditingTx] = useState(null);
  const [banner, setBanner] = useState(null);

  const showBanner = (type, message) => {
    setBanner({ type, message });
  };

  useEffect(() => {
    if (!banner || banner.type !== 'success') return undefined;
    const timer = setTimeout(() => setBanner(null), 3000);
    return () => clearTimeout(timer);
  }, [banner]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [txList, summaryData] = await Promise.all([
        fetchTransactions({
          month,
          type: filters.type,
          category: filters.category,
          search: filters.search.trim() || undefined,
          sort: filters.sort,
        }),
        fetchSummary(month),
      ]);
      setTransactions(txList);
      setSummary(summaryData);
      setBanner((prev) => (prev?.type === 'error' ? null : prev));
    } catch (err) {
      showBanner('error', getErrorMessage(err, 'Failed to load financial data.'));
    } finally {
      setLoading(false);
    }
  }, [month, filters]);

  useEffect(() => {
    const timer = setTimeout(loadData, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadData, filters.search]);

  const handleFilterChange = (partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const handleSaveTransaction = async (payload, editingId) => {
    try {
      if (editingId) {
        await updateTransaction(editingId, payload);
        setEditingTx(null);
        showBanner('success', 'Transaction updated.');
      } else {
        await createTransaction(payload);
        showBanner('success', 'Transaction added.');
      }
      // If user saved a transaction in a different month, jump to that month so they see it immediately
      const txMonth = payload.date.slice(0, 7);
      if (txMonth !== month) {
        setMonth(txMonth);
      } else {
        await loadData();
      }
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Could not save transaction.'));
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await deleteTransaction(id);
      if (editingTx?._id === id) {
        setEditingTx(null);
      }
      showBanner('success', 'Transaction deleted.');
      await loadData();
    } catch (err) {
      showBanner('error', getErrorMessage(err, 'Could not delete transaction.'));
    }
  };

  const handleSaveBudget = async (limit) => {
    try {
      await saveBudget(month, limit);
      showBanner('success', 'Monthly budget saved.');
      await loadData();
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Could not save budget.'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                SpendWise
              </h1>
              <p className="text-xs text-slate-500">
                Personal Expense &amp; Budget Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="active-month" className="text-sm font-medium text-slate-600">
              Month:
            </label>
            <input
              id="active-month"
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {banner && (
          <div
            role={banner.type === 'error' ? 'alert' : 'status'}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
              banner.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="ml-4 text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <SummaryCards summary={summary} />

        <BudgetPanel
          month={month}
          totalExpenses={summary?.totalExpenses ?? 0}
          budget={summary?.budget}
          onSaveBudget={handleSaveBudget}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
            <TransactionForm
              editingTransaction={editingTx}
              onSave={handleSaveTransaction}
              onCancelEdit={() => setEditingTx(null)}
            />
            <CategoryBreakdown breakdown={summary?.categoryBreakdown} />
          </div>

          <div className="lg:col-span-2">
            <TransactionList
              transactions={transactions}
              loading={loading}
              filters={filters}
              onFilterChange={handleFilterChange}
              onEdit={(tx) => setEditingTx(tx)}
              onDelete={handleDeleteTransaction}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
