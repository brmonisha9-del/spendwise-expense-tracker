const CATEGORIES = {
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

const ALL_CATEGORIES = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];

module.exports = { CATEGORIES, ALL_CATEGORIES };
