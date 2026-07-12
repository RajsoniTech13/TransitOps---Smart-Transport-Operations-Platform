const Driver = require('../models/Driver');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function createDriver(req, res, next) {
  try {
    const required = ['name', 'license_number', 'license_category', 'license_expiry_date', 'contact_number'];
    for (const field of required) {
      if (req.body[field] === undefined || req.body[field] === null) {
        throw new AppError(`Field '${field}' is required.`, 400);
      }
    }
    const driver = await Driver.create(req.body);
    created(res, { driver });
  } catch (err) {
    next(err);
  }
}

async function getAllDrivers(req, res, next) {
  try {
    const { status, search, page, limit } = {
      ...parsePagination(req.query),
      status: req.query.status,
      search: req.query.search,
    };
    const rows = await Driver.findAll({ status, search, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getDriverById(req, res, next) {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) throw new AppError('Driver not found.', 404);
    success(res, { driver });
  } catch (err) {
    next(err);
  }
}

async function updateDriver(req, res, next) {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) throw new AppError('Driver not found.', 404);

    const allowed = ['user_id', 'name', 'license_number', 'license_category', 'license_expiry_date', 'contact_number', 'safety_score', 'status'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) data[key] = req.body[key];
    }
    const updated = await Driver.update(req.params.id, data);
    success(res, { driver: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteDriver(req, res, next) {
  try {
    const result = await Driver.softDelete(req.params.id);
    if (!result) throw new AppError('Driver not found.', 404);
    success(res, { message: 'Driver deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

/** Get drivers available for dispatch */
async function getAvailableDrivers(req, res, next) {
  try {
    const drivers = await Driver.findAvailableForDispatch();
    success(res, { drivers });
  } catch (err) {
    next(err);
  }
}

module.exports = { createDriver, getAllDrivers, getDriverById, updateDriver, deleteDriver, getAvailableDrivers };
