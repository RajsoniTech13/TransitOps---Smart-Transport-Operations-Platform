const { query, queryOne } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create({ email, password_hash, role }) {
    const row = await queryOne(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, $3)
       RETURNING id, email, role, created_at`,
      [email, password_hash, role]
    );
    return row;
  }

  static async findByEmail(email) {
    return queryOne(
      `SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL`,
      [email]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT id, email, role, created_at, updated_at FROM users WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
  }

  static async findAll({ role, page = 1, limit = 20 } = {}) {
    let where = 'WHERE deleted_at IS NULL';
    const params = [];
    if (role) {
      params.push(role);
      where += ` AND role = $${params.length}`;
    }
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT id, email, role, created_at, updated_at
       FROM users ${where}
       ORDER BY created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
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
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${i} AND deleted_at IS NULL RETURNING id, email, role, updated_at`,
      values
    );
  }

  static async softDelete(id) {
    return queryOne(
      `UPDATE users SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id`,
      [id]
    );
  }

  static async countByRole() {
    const { rows } = await query(
      `SELECT role, COUNT(*)::int AS count FROM users WHERE deleted_at IS NULL GROUP BY role ORDER BY role`
    );
    return rows;
  }
}

module.exports = User;
