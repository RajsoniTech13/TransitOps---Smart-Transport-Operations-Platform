const { query, queryOne, transaction } = require('../config/database');

class Vehicle {
  static async create(data) {
    const {
      registration_number, vehicle_name, model, type,
      max_load_capacity, current_odometer = 0, acquisition_cost,
      status = 'Available', region = 'Global'
    } = data;
    return queryOne(
      `INSERT INTO vehicles (registration_number, vehicle_name, model, type, max_load_capacity, current_odometer, acquisition_cost, status, region)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [registration_number, vehicle_name, model, type, max_load_capacity, current_odometer, acquisition_cost, status, region]
    );
  }

  static async findById(id) {
    return queryOne(`SELECT * FROM vehicles WHERE id = $1 AND deleted_at IS NULL`, [id]);
  }

  static async findByRegistration(registration_number) {
    return queryOne(`SELECT * FROM vehicles WHERE registration_number = $1 AND deleted_at IS NULL`, [registration_number]);
  }

  static async findAll({ status, type, region, search, page = 1, limit = 20 } = {}) {
    const conditions = ['deleted_at IS NULL'];
    const params = [];
    let i = 1;

    if (status) { conditions.push(`status = $${i++}`); params.push(status); }
    if (type) { conditions.push(`type = $${i++}`); params.push(type); }
    if (region) { conditions.push(`region = $${i++}`); params.push(region); }
    if (search) {
      conditions.push(`(vehicle_name ILIKE $${i} OR registration_number ILIKE $${i} OR model ILIKE $${i})`);
      params.push(`%${search}%`);
      i++;
    }

    const where = conditions.join(' AND ');
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT * FROM vehicles WHERE ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  /** Vehicles available for dispatch: Available status only */
  static async findAvailableForDispatch() {
    const { rows } = await query(
      `SELECT * FROM vehicles WHERE status = 'Available' AND deleted_at IS NULL ORDER BY vehicle_name`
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
      `UPDATE vehicles SET ${fields.join(', ')} WHERE id = $${i} AND deleted_at IS NULL RETURNING *`,
      values
    );
  }

  static async updateStatus(id, status, client) {
    const db = client || { query };
    const fn = client ? (text, params) => client.query(text, params) : query;
    return (await fn(
      `UPDATE vehicles SET status = $1, updated_at = NOW() WHERE id = $2 AND deleted_at IS NULL RETURNING *`,
      [status, id]
    )).rows[0] || null;
  }

  static async softDelete(id) {
    return queryOne(`UPDATE vehicles SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id`, [id]);
  }

  static async countByStatus() {
    const { rows } = await query(
      `SELECT status, COUNT(*)::int AS count FROM vehicles WHERE deleted_at IS NULL GROUP BY status ORDER BY status`
    );
    return rows;
  }

  static async countByType() {
    const { rows } = await query(
      `SELECT type, COUNT(*)::int AS count FROM vehicles WHERE deleted_at IS NULL GROUP BY type ORDER BY type`
    );
    return rows;
  }

  static async total() {
    const { rows } = await query(`SELECT COUNT(*)::int AS total FROM vehicles WHERE deleted_at IS NULL`);
    return rows[0].total;
  }
}

module.exports = Vehicle;
