const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
  getMonthlySummary,
  getYearlySummary,
  getCategoryBreakdown,
} = require('../controllers/transactionController');

// Summary routes first so '/summary/...' isn't swallowed by '/:id'
router.get('/summary/monthly', getMonthlySummary);
router.get('/summary/yearly', getYearlySummary);
router.get('/summary/categories', getCategoryBreakdown);

router.route('/').post(createTransaction).get(getTransactions);
router.route('/:id').get(getTransaction).put(updateTransaction).delete(deleteTransaction);

module.exports = router;
