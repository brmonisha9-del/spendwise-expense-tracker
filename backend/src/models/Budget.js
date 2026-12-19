const mongoose = require('mongoose');

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

const budgetSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: [true, 'Month is required'],
      unique: true,
      match: [MONTH_REGEX, 'Month must be in YYYY-MM format (e.g. 2026-12)'],
    },
    limit: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [0.01, 'Budget limit must be greater than 0'],
      validate: {
        validator: (value) => Number.isFinite(value) && value > 0,
        message: 'Budget limit must be a valid positive number',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', budgetSchema);
