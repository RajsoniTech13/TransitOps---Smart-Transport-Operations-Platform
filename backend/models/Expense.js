const { query, queryOne } = require('../config/database');

class Expense {
  static async create(data) {
    const { vehicle_id, trip_id, expense_type, cost, description, logged_date } = data;
    return queryOne(
      `INSERT INTO expenses (vehicle_id, trip_id, expense_type, cost, description, logged_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [vehicle_id, trip_id, expense_type, cost, description, logged_date || new Date().toISOString().split('T')[0]]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT e.*, v.vehicle_name, v.registration_number
       FROM expenses e
       JOIN vehicles v ON e.vehicle_id = v.id
       WHERE e.id = $1`,
      [id]
    );
  }

  static async findAll({ vehicle_id, trip_id, expense_type, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    let i = 1;

    if (vehicle_id) { conditions.push(`e.vehicle_id = $${i++}`); params.push(vehicle_id); }
    if (trip_id) { conditions.push(`e.trip_id = $${i++}`); params.push(trip_id); }
    if (expense_type) { conditions.push(`e.expense_type = $${i++}`); params.push(expense_type); }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT e.*, v.vehicle_name, v.registration_number
       FROM expenses e
       JOIN vehicles v ON e.vehicle_id = v.id
       ${where}
       ORDER BY e.logged_date DESC, e.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  static async getTotalByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT COALESCE(SUM(cost), 0)::numeric AS total FROM expenses WHERE vehicle_id = $1`,
      [vehicleId]
    );
    return rows[0].total;
  }

  static async delete(id) {
    return queryOne(`DELETE FROM expenses WHERE id = $1 RETURNING id`, [id]);
  }
}

module.exports = Expense;
