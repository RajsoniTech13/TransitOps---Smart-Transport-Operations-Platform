const { query, queryOne, transaction } = require('../config/database');

class Trip {
  static async create(data) {
    const {
      source, destination, vehicle_id, driver_id,
      cargo_weight, planned_distance, revenue = 0
    } = data;
    return queryOne(
      `INSERT INTO trips (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT t.*, v.vehicle_name, v.registration_number AS vehicle_reg, v.type AS vehicle_type,
              d.name AS driver_name, d.license_number
       FROM trips t
       JOIN vehicles v ON t.vehicle_id = v.id
       JOIN drivers d ON t.driver_id = d.id
       WHERE t.id = $1`,
      [id]
    );
  }

  static async findAll({ status, vehicle_id, driver_id, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    let i = 1;

    if (status) { conditions.push(`t.status = $${i++}`); params.push(status); }
    if (vehicle_id) { conditions.push(`t.vehicle_id = $${i++}`); params.push(vehicle_id); }
    if (driver_id) { conditions.push(`t.driver_id = $${i++}`); params.push(driver_id); }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT t.*, v.vehicle_name, v.registration_number AS vehicle_reg, v.type AS vehicle_type,
              d.name AS driver_name
       FROM trips t
       JOIN vehicles v ON t.vehicle_id = v.id
       JOIN drivers d ON t.driver_id = d.id
       ${where}
       ORDER BY t.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];
    let i = 1;
    for (const [key, val] of Object.entries(data)) {
      if (val !== undefined) {
        fields.push(`${key} = $${i}`);
        values.push(val);
        i++;
      }
    }
    if (fields.length === 0) return null;
    fields.push(`updated_at = NOW()`);
    values.push(id);
    return queryOne(
      `UPDATE trips SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    );
  }

  static async countByStatus() {
    const { rows } = await query(
      `SELECT status, COUNT(*)::int AS count FROM trips GROUP BY status ORDER BY status`
    );
    return rows;
  }

  static async getCompletedByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT * FROM trips WHERE vehicle_id = $1 AND status = 'Completed' ORDER BY completed_at DESC`,
      [vehicleId]
    );
    return rows;
  }
}

module.exports = Trip;
