import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function SummaryCards({ summary }) {
  const { totalIncome = 0, totalExpenses = 0, balance = 0, budget = {} } = summary || {};
  const hasBudget = budget.limit !== null && budget.limit !== undefined;
  const isOverBudget = hasBudget && budget.remaining < 0;

  const cards = [
    {
      label: 'Total Income',
      value: formatCurrency(totalIncome),
      icon: ArrowDownLeft,
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueColor: 'text-emerald-700',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(totalExpenses),
      icon: ArrowUpRight,
      iconBg: 'bg-rose-50 text-rose-600',
      valueColor: 'text-rose-700',
    },
    {
      label: 'Net Balance',
      value: formatCurrency(balance),
      icon: Wallet,
      iconBg: 'bg-indigo-50 text-indigo-600',
      valueColor: balance >= 0 ? 'text-slate-900' : 'text-rose-700',
    },
    {
      label: hasBudget
        ? isOverBudget
          ? 'Over Budget By'
          : 'Budget Remaining'
        : 'Monthly Budget',
      value: hasBudget ? formatCurrency(Math.abs(budget.remaining)) : 'Not set',
      icon: PiggyBank,
      iconBg: isOverBudget
        ? 'bg-rose-50 text-rose-600'
        : budget.status === 'warning'
        ? 'bg-amber-50 text-amber-600'
        : 'bg-sky-50 text-sky-600',
      valueColor: isOverBudget
        ? 'text-rose-700'
        : budget.status === 'warning'
        ? 'text-amber-700'
        : 'text-slate-900',
    },
  ];

  return (
    <section
      aria-label="Monthly summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <span className={`rounded-lg p-2 ${card.iconBg}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className={`mt-3 text-2xl font-semibold tracking-tight ${card.valueColor}`}>
              {card.value}
            </p>
          </div>
        );
      })}
    </section>
  );
}
