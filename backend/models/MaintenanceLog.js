const { query, queryOne } = require('../config/database');

class MaintenanceLog {
  static async create(data) {
    const { vehicle_id, description, cost = 0, status = 'Open', logged_date } = data;
    return queryOne(
      `INSERT INTO maintenance_logs (vehicle_id, description, cost, status, logged_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [vehicle_id, description, cost, status, logged_date || new Date().toISOString().split('T')[0]]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT ml.*, v.vehicle_name, v.registration_number
       FROM maintenance_logs ml
       JOIN vehicles v ON ml.vehicle_id = v.id
       WHERE ml.id = $1`,
      [id]
    );
  }

  static async findAll({ vehicle_id, status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    let i = 1;

    if (vehicle_id) { conditions.push(`ml.vehicle_id = $${i++}`); params.push(vehicle_id); }
    if (status) { conditions.push(`ml.status = $${i++}`); params.push(status); }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT ml.*, v.vehicle_name, v.registration_number
       FROM maintenance_logs ml
       JOIN vehicles v ON ml.vehicle_id = v.id
       ${where}
       ORDER BY ml.logged_date DESC, ml.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  static async complete(id, resolved_date) {
    return queryOne(
      `UPDATE maintenance_logs SET status = 'Completed', resolved_date = $1 WHERE id = $2 RETURNING *`,
      [resolved_date || new Date().toISOString().split('T')[0], id]
    );
  }

  static async getOpenByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT * FROM maintenance_logs WHERE vehicle_id = $1 AND status = 'Open'`,
      [vehicleId]
    );
    return rows;
  }

  static async getTotalCostByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT COALESCE(SUM(cost), 0)::numeric AS total FROM maintenance_logs WHERE vehicle_id = $1`,
      [vehicleId]
    );
    return rows[0].total;
  }
}

module.exports = MaintenanceLog;
