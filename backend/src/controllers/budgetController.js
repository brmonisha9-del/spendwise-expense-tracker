const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const {
  isValidMonth,
  getMonthDateRange,
  getCurrentMonth,
  createHttpError,
} = require('../utils/validators');

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

async function getBudget(req, res, next) {
  try {
    const { month } = req.params;
    if (!isValidMonth(month)) {
      throw createHttpError(400, 'Month must be in YYYY-MM format.');
    }

    const budget = await Budget.findOne({ month }).lean();
    res.status(200).json({ data: budget || { month, limit: null } });
  } catch (err) {
    next(err);
  }
}

async function upsertBudget(req, res, next) {
  try {
    const { month } = req.params;
    if (!isValidMonth(month)) {
      throw createHttpError(400, 'Month must be in YYYY-MM format.');
    }

    const parsedLimit = Number(req.body?.limit);
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      throw createHttpError(400, 'Budget limit must be a positive number.');
    }

    const budget = await Budget.findOneAndUpdate(
      { month },
      { month, limit: roundCurrency(parsedLimit) },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(200).json({ data: budget });
  } catch (err) {
    next(err);
  }
}

async function getSummary(req, res, next) {
  try {
    const month = req.query.month || getCurrentMonth();
    if (!isValidMonth(month)) {
      throw createHttpError(400, 'Month query must use YYYY-MM format.');
    }

    const { start, end } = getMonthDateRange(month);

    const [transactions, budgetDoc] = await Promise.all([
      Transaction.find({ date: { $gte: start, $lt: end } }).lean(),
      Budget.findOne({ month }).lean(),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    const expenseByCategory = {};

    for (const tx of transactions) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
        expenseByCategory[tx.category] =
          (expenseByCategory[tx.category] || 0) + tx.amount;
      }
    }

    totalIncome = roundCurrency(totalIncome);
    totalExpenses = roundCurrency(totalExpenses);
    const balance = roundCurrency(totalIncome - totalExpenses);

    const categoryBreakdown = Object.entries(expenseByCategory)
      .map(([category, total]) => ({
        category,
        total: roundCurrency(total),
        percentage:
          totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    const budgetLimit = budgetDoc ? budgetDoc.limit : null;
    let budgetRemaining = null;
    let budgetUsedPercent = null;
    let budgetStatus = 'unset';

    if (budgetLimit !== null && budgetLimit > 0) {
      budgetRemaining = roundCurrency(budgetLimit - totalExpenses);
      const rawUsedPercent = (totalExpenses / budgetLimit) * 100;
      budgetUsedPercent = Math.round(rawUsedPercent);
      if (rawUsedPercent >= 100) {
        budgetStatus = 'exceeded';
      } else if (rawUsedPercent >= 80) {
        budgetStatus = 'warning';
      } else {
        budgetStatus = 'safe';
      }
    }

    res.status(200).json({
      data: {
        month,
        transactionCount: transactions.length,
        totalIncome,
        totalExpenses,
        balance,
        categoryBreakdown,
        budget: {
          limit: budgetLimit,
          remaining: budgetRemaining,
          usedPercent: budgetUsedPercent,
          status: budgetStatus,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBudget, upsertBudget, getSummary };
