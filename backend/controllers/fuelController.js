const FuelLog = require('../models/FuelLog');
const Vehicle = require('../models/Vehicle');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function createFuelLog(req, res, next) {
  try {
    const { vehicle_id, trip_id, liters, cost, logged_date } = req.body;

    if (!vehicle_id || liters === undefined || cost === undefined) {
      throw new AppError('vehicle_id, liters, and cost are required.', 400);
    }

    const vehicle = await Vehicle.findById(vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);

    const log = await FuelLog.create({ vehicle_id, trip_id, liters, cost, logged_date });
    created(res, { fuelLog: log });
  } catch (err) {
    next(err);
  }
}

async function getAllFuelLogs(req, res, next) {
  try {
    const { vehicle_id, trip_id, page, limit } = {
      ...parsePagination(req.query),
      vehicle_id: req.query.vehicle_id,
      trip_id: req.query.trip_id,
    };
    const rows = await FuelLog.findAll({ vehicle_id, trip_id, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getFuelLogById(req, res, next) {
  try {
    const log = await FuelLog.findById(req.params.id);
    if (!log) throw new AppError('Fuel log not found.', 404);
    success(res, { fuelLog: log });
  } catch (err) {
    next(err);
  }
}

async function deleteFuelLog(req, res, next) {
  try {
    const result = await FuelLog.delete(req.params.id);
    if (!result) throw new AppError('Fuel log not found.', 404);
    success(res, { message: 'Fuel log deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createFuelLog, getAllFuelLogs, getFuelLogById, deleteFuelLog };
