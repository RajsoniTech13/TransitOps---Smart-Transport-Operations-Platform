const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const FuelLog = require('../models/FuelLog');
const { transaction } = require('../config/database');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');
const { validateTripForDispatch, validateTripCompletion, validateTripCancellation } = require('../utils/validators');

/**
 * POST /api/trips
 * Create a trip in Draft status
 */
async function createTrip(req, res, next) {
  try {
    const { source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue } = req.body;

    const required = ['source', 'destination', 'vehicle_id', 'driver_id', 'cargo_weight', 'planned_distance'];
    for (const field of required) {
      if (req.body[field] === undefined || req.body[field] === null) {
        throw new AppError(`Field '${field}' is required.`, 400);
      }
    }

    // Basic validation even for Draft (cargo weight vs capacity)
    const vehicle = await Vehicle.findById(vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);
    if (cargo_weight > vehicle.max_load_capacity) {
      throw new AppError(
        `Cargo weight (${cargo_weight} kg) exceeds vehicle's maximum capacity (${vehicle.max_load_capacity} kg).`,
        400
      );
    }

    const trip = await Trip.create({ source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue: revenue || 0 });
    created(res, { trip });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/trips
 */
async function getAllTrips(req, res, next) {
  try {
    const { status, vehicle_id, driver_id, page, limit } = {
      ...parsePagination(req.query),
      status: req.query.status,
      vehicle_id: req.query.vehicle_id,
      driver_id: req.query.driver_id,
    };
    const rows = await Trip.findAll({ status, vehicle_id, driver_id, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/trips/:id
 */
async function getTripById(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);
    success(res, { trip });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/trips/:id/dispatch
 * Draft → Dispatched: validates all rules, changes vehicle & driver to On Trip
 */
async function dispatchTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);
    if (trip.status !== 'Draft') {
      throw new AppError(`Only Draft trips can be dispatched. Current status: ${trip.status}`, 400);
    }

    // Full validation
    await validateTripForDispatch(trip.vehicle_id, trip.driver_id, trip.cargo_weight);

    const result = await transaction(async (client) => {
      // Update trip status
      const q = (text, params) => client.query(text, params);
      const tripRes = await q(
        `UPDATE trips SET status = 'Dispatched', dispatched_at = NOW(), updated_at = NOW() WHERE id = $1 RETURNING *`,
        [trip.id]
      );

      // Update vehicle status to On Trip
      await q(
        `UPDATE vehicles SET status = 'On Trip', updated_at = NOW() WHERE id = $1`,
        [trip.vehicle_id]
      );

      // Update driver status to On Trip
      await q(
        `UPDATE drivers SET status = 'On Trip', updated_at = NOW() WHERE id = $1`,
        [trip.driver_id]
      );

      return tripRes.rows[0];
    });

    // Fetch enriched trip
    const updatedTrip = await Trip.findById(trip.id);
    success(res, { trip: updatedTrip, message: 'Trip dispatched. Vehicle and driver marked as On Trip.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/trips/:id/complete
 * Dispatched → Completed: records odometer + fuel, changes vehicle & driver to Available
 */
async function completeTrip(req, res, next) {
  try {
    const { end_odometer, fuel_consumed, start_odometer } = req.body;

    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);

    await validateTripCompletion(trip);

    if (end_odometer === undefined || end_odometer === null) {
      throw new AppError('end_odometer is required to complete a trip.', 400);
    }

    const actualStart = start_odometer || trip.start_odometer;
    const result = await transaction(async (client) => {
      const q = (text, params) => client.query(text, params);

      // Update trip
      const tripRes = await q(
        `UPDATE trips
         SET status = 'Completed',
             start_odometer = COALESCE($1, start_odometer),
             end_odometer = $2,
             fuel_consumed = $3,
             completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        [actualStart, end_odometer, fuel_consumed || null, trip.id]
      );

      // Update vehicle: status to Available, update odometer
      await q(
        `UPDATE vehicles SET status = 'Available', current_odometer = $1, updated_at = NOW() WHERE id = $2`,
        [end_odometer, trip.vehicle_id]
      );

      // Update driver: status to Available
      await q(
        `UPDATE drivers SET status = 'Available', updated_at = NOW() WHERE id = $1`,
        [trip.driver_id]
      );

      // Auto-create fuel log if fuel_consumed provided
      if (fuel_consumed && fuel_consumed > 0) {
        const vehicle = (await q(`SELECT current_odometer FROM vehicles WHERE id = $1`, [trip.vehicle_id])).rows[0];
        const distance = end_odometer - (actualStart || vehicle?.current_odometer || 0);
        // Estimate cost: assume average fuel price if not provided (optional)
        await q(
          `INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, logged_date)
           VALUES ($1, $2, $3, 0, CURRENT_DATE)`,
          [trip.vehicle_id, trip.id, fuel_consumed]
        );
      }

      return tripRes.rows[0];
    });

    const updatedTrip = await Trip.findById(trip.id);
    success(res, { trip: updatedTrip, message: 'Trip completed. Vehicle and driver marked as Available.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/trips/:id/cancel
 * Dispatched → Cancelled: restores vehicle & driver to Available
 */
async function cancelTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);

    await validateTripCancellation(trip);

    const result = await transaction(async (client) => {
      const q = (text, params) => client.query(text, params);

      // Update trip
      await q(
        `UPDATE trips SET status = 'Cancelled', updated_at = NOW() WHERE id = $1`,
        [trip.id]
      );

      // Restore vehicle to Available (unless it has open maintenance)
      const vRes = await q(
        `SELECT id FROM maintenance_logs WHERE vehicle_id = $1 AND status = 'Open' LIMIT 1`,
        [trip.vehicle_id]
      );
      const hasOpenMaintenance = vRes.rows.length > 0;

      await q(
        `UPDATE vehicles SET status = $1, updated_at = NOW() WHERE id = $2`,
        [hasOpenMaintenance ? 'In Shop' : 'Available', trip.vehicle_id]
      );

      // Restore driver to Available
      await q(
        `UPDATE drivers SET status = 'Available', updated_at = NOW() WHERE id = $1`,
        [trip.driver_id]
      );
    });

    const updatedTrip = await Trip.findById(trip.id);
    success(res, { trip: updatedTrip, message: 'Trip cancelled. Vehicle and driver restored to Available.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/trips/:id
 * Update trip details (only Draft trips can be freely edited)
 */
async function updateTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);
    if (trip.status !== 'Draft') {
      throw new AppError('Only Draft trips can be edited. Current status: ' + trip.status, 400);
    }

    const allowed = ['source', 'destination', 'vehicle_id', 'driver_id', 'cargo_weight', 'planned_distance', 'revenue'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) data[key] = req.body[key];
    }

    const updated = await Trip.update(req.params.id, data);
    success(res, { trip: updated });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/trips/:id
 * Only Draft trips can be deleted
 */
async function deleteTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) throw new AppError('Trip not found.', 404);
    if (trip.status !== 'Draft') {
      throw new AppError('Only Draft trips can be deleted. Cancel or complete this trip instead.', 400);
    }
    await Trip.update(req.params.id, { status: 'Cancelled' });
    success(res, { message: 'Draft trip deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTrip, getAllTrips, getTripById, updateTrip, deleteTrip,
  dispatchTrip, completeTrip, cancelTrip
};
