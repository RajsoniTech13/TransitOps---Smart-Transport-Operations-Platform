const User = require('../models/User');
const { success, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function getAllUsers(req, res, next) {
  try {
    const { role, page, limit } = { ...parsePagination(req.query), role: req.query.role };
    const rows = await User.findAll({ role, page, limit });
    // Simple total (no filter count for now, can be enhanced)
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found.', 404);
    success(res, { user });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const allowed = ['email', 'role'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) data[key] = req.body[key];
    }
    const user = await User.update(req.params.id, data);
    if (!user) throw new AppError('User not found.', 404);
    success(res, { user });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const result = await User.softDelete(req.params.id);
    if (!result) throw new AppError('User not found.', 404);
    success(res, { message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
