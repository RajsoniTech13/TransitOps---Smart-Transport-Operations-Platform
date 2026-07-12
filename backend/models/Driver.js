const { query, queryOne } = require('../config/database');

class Driver {
  static async create(data) {
    const {
      user_id, name, license_number, license_category,
      license_expiry_date, contact_number, safety_score = 100,
      status = 'Available'
    } = data;
    return queryOne(
      `INSERT INTO drivers (user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT d.*, u.email, u.role AS user_role
       FROM drivers d
       LEFT JOIN users u ON d.user_id = u.id
       WHERE d.id = $1 AND d.deleted_at IS NULL`,
      [id]
    );
  }

  static async findAll({ status, search, page = 1, limit = 20 } = {}) {
    const conditions = ['d.deleted_at IS NULL'];
    const params = [];
    let i = 1;

    if (status) { conditions.push(`d.status = $${i++}`); params.push(status); }
    if (search) {
      conditions.push(`(d.name ILIKE $${i} OR d.license_number ILIKE $${i})`);
      params.push(`%${search}%`);
      i++;
    }

    const where = conditions.join(' AND ');
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT d.*, u.email
       FROM drivers d
       LEFT JOIN users u ON d.user_id = u.id
       WHERE ${where}
       ORDER BY d.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  /** Drivers available for dispatch: Available status + non-expired license */
  static async findAvailableForDispatch() {
    const { rows } = await query(
      `SELECT * FROM drivers
       WHERE status = 'Available'
         AND license_expiry_date >= CURRENT_DATE
         AND deleted_at IS NULL
       ORDER BY name`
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
      `UPDATE drivers SET ${fields.join(', ')} WHERE id = $${i} AND deleted_at IS NULL RETURNING *`,
      values
    );
  }

  static async updateStatus(id, status, client) {
    const fn = client ? (text, params) => client.query(text, params) : query;
    return (await fn(
      `UPDATE drivers SET status = $1, updated_at = NOW() WHERE id = $2 AND deleted_at IS NULL RETURNING *`,
      [status, id]
    )).rows[0] || null;
  }

  static async softDelete(id) {
    return queryOne(`UPDATE drivers SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id`, [id]);
  }

  static async countByStatus() {
    const { rows } = await query(
      `SELECT status, COUNT(*)::int AS count FROM drivers WHERE deleted_at IS NULL GROUP BY status ORDER BY status`
    );
    return rows;
  }

  /** Drivers with licenses expiring within N days */
  static async findExpiringLicenses(days = 30) {
    const { rows } = await query(
      `SELECT * FROM drivers
       WHERE license_expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + $1
         AND deleted_at IS NULL
       ORDER BY license_expiry_date ASC`,
      [days]
    );
    return rows;
  }
}

module.exports = Driver;
