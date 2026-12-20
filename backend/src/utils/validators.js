const { CATEGORIES } = require('../constants/categories');

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function isValidMonth(month) {
  return typeof month === 'string' && MONTH_REGEX.test(month);
}

/**
 * Returns the UTC start (inclusive) and end (exclusive) Date boundaries
 * for a given YYYY-MM string so dates never shift across local timezones.
 */
function getMonthDateRange(month) {
  const [yearStr, monthStr] = month.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0));
  return { start, end };
}

function getCurrentMonth() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createHttpError(statusCode, message, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (details) error.details = details;
  return error;
}

function validateTransactionPayload(payload) {
  const errors = [];
  const { title, amount, type, category, date, note } = payload || {};

  if (typeof title !== 'string' || title.trim().length < 2) {
    errors.push('Title must be at least 2 characters.');
  } else if (title.trim().length > 80) {
    errors.push('Title cannot exceed 80 characters.');
  }

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.push('Amount must be a positive number.');
  }

  if (!['income', 'expense'].includes(type)) {
    errors.push('Type must be either "income" or "expense".');
  } else {
    const allowedCategories = CATEGORIES[type];
    if (typeof category !== 'string' || !allowedCategories.includes(category.trim())) {
      errors.push(
        `Category must be one of: ${allowedCategories.join(', ')} for ${type}.`
      );
    }
  }

  let parsedDate;
  if (date === undefined || date === null || date === '') {
    parsedDate = new Date();
  } else {
    parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Date must be a valid date.');
    }
  }

  if (note !== undefined && note !== null) {
    if (typeof note !== 'string') {
      errors.push('Note must be text.');
    } else if (note.trim().length > 250) {
      errors.push('Note cannot exceed 250 characters.');
    }
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors[0], errors);
  }

  return {
    title: title.trim(),
    amount: Math.round(parsedAmount * 100) / 100,
    type,
    category: category.trim(),
    date: parsedDate,
    note: typeof note === 'string' ? note.trim() : '',
  };
}

module.exports = {
  isValidMonth,
  getMonthDateRange,
  getCurrentMonth,
  escapeRegex,
  createHttpError,
  validateTransactionPayload,
};
