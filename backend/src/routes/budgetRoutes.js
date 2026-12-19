const express = require('express');
const {
  getBudget,
  upsertBudget,
  getSummary,
} = require('../controllers/budgetController');

const router = express.Router();

router.get('/summary', getSummary);
router.route('/budgets/:month').get(getBudget).put(upsertBudget);

module.exports = router;
