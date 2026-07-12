const { query, queryOne } = require('../config/database');

class FuelLog {
  static async create(data) {
    const { vehicle_id, trip_id, liters, cost, logged_date } = data;
    return queryOne(
      `INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, logged_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [vehicle_id, trip_id, liters, cost, logged_date || new Date().toISOString().split('T')[0]]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT fl.*, v.vehicle_name, v.registration_number
       FROM fuel_logs fl
       JOIN vehicles v ON fl.vehicle_id = v.id
       WHERE fl.id = $1`,
      [id]
    );
  }

  static async findAll({ vehicle_id, trip_id, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    let i = 1;

    if (vehicle_id) { conditions.push(`fl.vehicle_id = $${i++}`); params.push(vehicle_id); }
    if (trip_id) { conditions.push(`fl.trip_id = $${i++}`); params.push(trip_id); }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT fl.*, v.vehicle_name, v.registration_number
       FROM fuel_logs fl
       JOIN vehicles v ON fl.vehicle_id = v.id
       ${where}
       ORDER BY fl.logged_date DESC, fl.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  static async getTotalByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT
         COALESCE(SUM(liters), 0)::numeric AS total_liters,
         COALESCE(SUM(cost), 0)::numeric AS total_cost
       FROM fuel_logs
       WHERE vehicle_id = $1`,
      [vehicleId]
    );
    return rows[0];
  }

  static async delete(id) {
    return queryOne(`DELETE FROM fuel_logs WHERE id = $1 RETURNING id`, [id]);
  }
}

module.exports = FuelLog;
