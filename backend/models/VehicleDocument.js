const { query, queryOne } = require('../config/database');

class VehicleDocument {
  static async create(data) {
    const { vehicle_id, document_name, document_url, expiry_date } = data;
    return queryOne(
      `INSERT INTO vehicle_documents (vehicle_id, document_name, document_url, expiry_date)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [vehicle_id, document_name, document_url, expiry_date || null]
    );
  }

  static async findById(id) {
    return queryOne(
      `SELECT vd.*, v.vehicle_name, v.registration_number
       FROM vehicle_documents vd
       JOIN vehicles v ON vd.vehicle_id = v.id
       WHERE vd.id = $1`,
      [id]
    );
  }

  static async findAll({ vehicle_id, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    let i = 1;

    if (vehicle_id) { conditions.push(`vd.vehicle_id = $${i++}`); params.push(vehicle_id); }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const { rows } = await query(
      `SELECT vd.*, v.vehicle_name, v.registration_number
       FROM vehicle_documents vd
       JOIN vehicles v ON vd.vehicle_id = v.id
       ${where}
       ORDER BY vd.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      params
    );
    return rows;
  }

  static async delete(id) {
    return queryOne(`DELETE FROM vehicle_documents WHERE id = $1 RETURNING id`, [id]);
  }

  static async findByVehicle(vehicleId) {
    const { rows } = await query(
      `SELECT * FROM vehicle_documents WHERE vehicle_id = $1 ORDER BY created_at DESC`,
      [vehicleId]
    );
    return rows;
  }
}

module.exports = VehicleDocument;
