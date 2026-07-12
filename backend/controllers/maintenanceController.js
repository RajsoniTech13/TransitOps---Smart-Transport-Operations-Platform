const MaintenanceLog = require('../models/MaintenanceLog');
const Vehicle = require('../models/Vehicle');
const { transaction } = require('../config/database');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/maintenance
 * Creates maintenance log AND sets vehicle status to In Shop
 */
async function createMaintenance(req, res, next) {
  try {
    const { vehicle_id, description, cost, logged_date } = req.body;

    if (!vehicle_id || !description) {
      throw new AppError('vehicle_id and description are required.', 400);
    }

    const vehicle = await Vehicle.findById(vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);
    if (vehicle.status === 'Retired') {
      throw new AppError('Cannot create maintenance for a retired vehicle.', 400);
    }

    const result = await transaction(async (client) => {
      const q = (text, params) => client.query(text, params);

      // Create maintenance log
      const logRes = await q(
        `INSERT INTO maintenance_logs (vehicle_id, description, cost, status, logged_date)
         VALUES ($1, $2, $3, 'Open', $4)
         RETURNING *`,
        [vehicle_id, description, cost || 0, logged_date || new Date().toISOString().split('T')[0]]
      );

      // Set vehicle to In Shop
      await q(
        `UPDATE vehicles SET status = 'In Shop', updated_at = NOW() WHERE id = $1`,
        [vehicle_id]
      );

      return logRes.rows[0];
    });

    const log = await MaintenanceLog.findById(result.id);
    created(res, { maintenance: log, message: 'Maintenance created. Vehicle status set to In Shop.' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/maintenance
 */
async function getAllMaintenance(req, res, next) {
  try {
    const { vehicle_id, status, page, limit } = {
      ...parsePagination(req.query),
      vehicle_id: req.query.vehicle_id,
      status: req.query.status,
    };
    const rows = await MaintenanceLog.findAll({ vehicle_id, status, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/maintenance/:id
 */
async function getMaintenanceById(req, res, next) {
  try {
    const log = await MaintenanceLog.findById(req.params.id);
    if (!log) throw new AppError('Maintenance log not found.', 404);
    success(res, { maintenance: log });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/maintenance/:id/complete
 * Closes maintenance AND restores vehicle to Available (unless retired)
 */
async function completeMaintenance(req, res, next) {
  try {
    const { resolved_date } = req.body;
    const log = await MaintenanceLog.findById(req.params.id);
    if (!log) throw new AppError('Maintenance log not found.', 404);
    if (log.status === 'Completed') {
      throw new AppError('This maintenance is already completed.', 400);
    }

    const vehicle = await Vehicle.findById(log.vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);

    await transaction(async (client) => {
      const q = (text, params) => client.query(text, params);

      // Complete the log
      await q(
        `UPDATE maintenance_logs SET status = 'Completed', resolved_date = $1 WHERE id = $2`,
        [resolved_date || new Date().toISOString().split('T')[0], log.id]
      );

      // Check if vehicle has any other open maintenance
      const openRes = await q(
        `SELECT id FROM maintenance_logs WHERE vehicle_id = $1 AND status = 'Open' AND id != $2 LIMIT 1`,
        [log.vehicle_id, log.id]
      );

      // Only restore to Available if no other open maintenance and not retired
      if (openRes.rows.length === 0 && vehicle.status !== 'Retired') {
        await q(
          `UPDATE vehicles SET status = 'Available', updated_at = NOW() WHERE id = $1`,
          [log.vehicle_id]
        );
      }
    });

    const updated = await MaintenanceLog.findById(log.id);
    success(res, { maintenance: updated, message: 'Maintenance completed. Vehicle status restored to Available.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createMaintenance, getAllMaintenance, getMaintenanceById, completeMaintenance };
