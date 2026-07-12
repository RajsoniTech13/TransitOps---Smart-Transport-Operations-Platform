const Expense = require('../models/Expense');
const Vehicle = require('../models/Vehicle');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function createExpense(req, res, next) {
  try {
    const { vehicle_id, trip_id, expense_type, cost, description, logged_date } = req.body;

    if (!vehicle_id || !expense_type || cost === undefined) {
      throw new AppError('vehicle_id, expense_type, and cost are required.', 400);
    }

    const validTypes = ['Fuel', 'Toll', 'Maintenance', 'Other'];
    if (!validTypes.includes(expense_type)) {
      throw new AppError(`Invalid expense_type. Must be one of: ${validTypes.join(', ')}`, 400);
    }

    const vehicle = await Vehicle.findById(vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);

    const expense = await Expense.create({ vehicle_id, trip_id, expense_type, cost, description, logged_date });
    created(res, { expense });
  } catch (err) {
    next(err);
  }
}

async function getAllExpenses(req, res, next) {
  try {
    const { vehicle_id, trip_id, expense_type, page, limit } = {
      ...parsePagination(req.query),
      vehicle_id: req.query.vehicle_id,
      trip_id: req.query.trip_id,
      expense_type: req.query.expense_type,
    };
    const rows = await Expense.findAll({ vehicle_id, trip_id, expense_type, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getExpenseById(req, res, next) {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) throw new AppError('Expense not found.', 404);
    success(res, { expense });
  } catch (err) {
    next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const result = await Expense.delete(req.params.id);
    if (!result) throw new AppError('Expense not found.', 404);
    success(res, { message: 'Expense deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createExpense, getAllExpenses, getExpenseById, deleteExpense };
