const express = require('express');
const router = express.Router();
const { createExpense, getAllExpenses, getExpenseById, deleteExpense } = require('../controllers/expenseController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager & Financial Analyst: create & delete
router.post('/', restrict('Fleet Manager', 'Financial Analyst'), createExpense);
router.delete('/:id', restrict('Fleet Manager'), deleteExpense);

// All authenticated users: read
router.get('/', getAllExpenses);
router.get('/:id', getExpenseById);

module.exports = router;
