export const CATEGORIES = {
  expense: [
    'Food',
    'Transport',
    'Rent',
    'Utilities',
    'Shopping',
    'Health',
    'Entertainment',
    'Other',
  ],
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
};

export const ALL_CATEGORIES = [
  ...new Set([...CATEGORIES.expense, ...CATEGORIES.income]),
];

export const CATEGORY_BAR_COLORS = {
  Food: 'bg-orange-500',
  Transport: 'bg-sky-500',
  Rent: 'bg-violet-500',
  Utilities: 'bg-cyan-500',
  Shopping: 'bg-pink-500',
  Health: 'bg-emerald-500',
  Entertainment: 'bg-amber-500',
  Other: 'bg-slate-500',
};
