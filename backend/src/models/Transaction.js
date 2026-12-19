const mongoose = require('mongoose');
const { CATEGORIES } = require('../constants/categories');

const transactionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [80, 'Title cannot exceed 80 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      validate: {
        validator: (value) => Number.isFinite(value) && value > 0,
        message: 'Amount must be a valid positive number',
      },
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: ['income', 'expense'],
        message: 'Type must be either income or expense',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      validate: {
        validator(value) {
          const allowed = CATEGORIES[this.type] || [];
          return allowed.includes(value);
        },
        message: (props) =>
          `"${props.value}" is not a valid category for the selected transaction type`,
      },
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [250, 'Note cannot exceed 250 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Speeds up common monthly filtering and sorting queries
transactionSchema.index({ date: -1, type: 1, category: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
