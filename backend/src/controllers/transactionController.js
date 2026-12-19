const Transaction = require('../models/Transaction');
const {
  isValidMonth,
  getMonthDateRange,
  escapeRegex,
  createHttpError,
  validateTransactionPayload,
} = require('../utils/validators');

const SORT_OPTIONS = {
  newest: { date: -1, createdAt: -1 },
  oldest: { date: 1, createdAt: 1 },
  highest: { amount: -1, date: -1 },
  lowest: { amount: 1, date: -1 },
};

async function getTransactions(req, res, next) {
  try {
    const { month, type, category, search, sort = 'newest' } = req.query;
    const filter = {};

    if (month) {
      if (!isValidMonth(month)) {
        throw createHttpError(400, 'Month query must use YYYY-MM format.');
      }
      const { start, end } = getMonthDateRange(month);
      filter.date = { $gte: start, $lt: end };
    }

    if (type && type !== 'all') {
      if (!['income', 'expense'].includes(type)) {
        throw createHttpError(400, 'Type filter must be "income" or "expense".');
      }
      filter.type = type;
    }

    if (category && category !== 'all') {
      filter.category = String(category).trim();
    }

    if (search && String(search).trim() !== '') {
      const safePattern = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ title: safePattern }, { note: safePattern }];
    }

    const sortSpec = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
    const transactions = await Transaction.find(filter).sort(sortSpec).lean();

    res.status(200).json({ data: transactions });
  } catch (err) {
    next(err);
  }
}

async function getTransactionById(req, res, next) {
  try {
    const transaction = await Transaction.findById(req.params.id).lean();
    if (!transaction) {
      throw createHttpError(404, 'Transaction not found.');
    }
    res.status(200).json({ data: transaction });
  } catch (err) {
    next(err);
  }
}

async function createTransaction(req, res, next) {
  try {
    const cleanData = validateTransactionPayload(req.body);
    const created = await Transaction.create(cleanData);
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

async function updateTransaction(req, res, next) {
  try {
    const existing = await Transaction.findById(req.params.id);
    if (!existing) {
      throw createHttpError(404, 'Transaction not found.');
    }

    const cleanData = validateTransactionPayload(req.body);
    existing.title = cleanData.title;
    existing.amount = cleanData.amount;
    existing.type = cleanData.type;
    existing.category = cleanData.category;
    existing.date = cleanData.date;
    existing.note = cleanData.note;

    const updated = await existing.save();
    res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteTransaction(req, res, next) {
  try {
    const deleted = await Transaction.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw createHttpError(404, 'Transaction not found.');
    }
    res.status(200).json({ message: 'Transaction deleted.', data: deleted });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
