const Vehicle = require('../models/Vehicle');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function createVehicle(req, res, next) {
  try {
    const required = ['registration_number', 'vehicle_name', 'model', 'type', 'max_load_capacity', 'acquisition_cost'];
    for (const field of required) {
      if (req.body[field] === undefined || req.body[field] === null) {
        throw new AppError(`Field '${field}' is required.`, 400);
      }
    }
    const vehicle = await Vehicle.create(req.body);
    created(res, { vehicle });
  } catch (err) {
    next(err);
  }
}

async function getAllVehicles(req, res, next) {
  try {
    const { status, type, region, search, page, limit } = {
      ...parsePagination(req.query),
      status: req.query.status,
      type: req.query.type,
      region: req.query.region,
      search: req.query.search,
    };
    const rows = await Vehicle.findAll({ status, type, region, search, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getVehicleById(req, res, next) {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);
    success(res, { vehicle });
  } catch (err) {
    next(err);
  }
}

async function updateVehicle(req, res, next) {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);

    const allowed = ['vehicle_name', 'model', 'type', 'max_load_capacity', 'current_odometer', 'acquisition_cost', 'status', 'region'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) data[key] = req.body[key];
    }
    const updated = await Vehicle.update(req.params.id, data);
    success(res, { vehicle: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteVehicle(req, res, next) {
  try {
    const result = await Vehicle.softDelete(req.params.id);
    if (!result) throw new AppError('Vehicle not found.', 404);
    success(res, { message: 'Vehicle deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

/** Get vehicles available for dispatch */
async function getAvailableVehicles(req, res, next) {
  try {
    const vehicles = await Vehicle.findAvailableForDispatch();
    success(res, { vehicles });
  } catch (err) {
    next(err);
  }
}

module.exports = { createVehicle, getAllVehicles, getVehicleById, updateVehicle, deleteVehicle, getAvailableVehicles };
