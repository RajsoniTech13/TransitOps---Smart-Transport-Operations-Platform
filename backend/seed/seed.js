/**
 * TransitOps Database Seeder
 * Run: node seed/seed.js
 *
 * This script:
 * 1. Creates the ENUM types (safe: IF NOT EXISTS via DO blocks)
 * 2. Creates all tables
 * 3. Creates all indexes
 * 4. Seeds initial data (users, vehicles, drivers)
 */

require('dotenv').config();
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

async function run() {
  const client = await pool.connect();
  try {
    console.log('[Seed] Starting database setup...\n');

    // ============================================================
    // 1. ENUMS
    // ============================================================
    console.log('[Seed] Creating ENUM types...');
    const enums = [
      { name: 'user_role', values: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] },
      { name: 'vehicle_status', values: ['Available', 'On Trip', 'In Shop', 'Retired'] },
      { name: 'driver_status', values: ['Available', 'On Trip', 'Off Duty', 'Suspended'] },
      { name: 'trip_status', values: ['Draft', 'Dispatched', 'Completed', 'Cancelled'] },
      { name: 'expense_type', values: ['Fuel', 'Toll', 'Maintenance', 'Other'] },
      { name: 'maintenance_status', values: ['Open', 'Completed'] },
    ];

    for (const e of enums) {
      await client.query(`DO $$ BEGIN
        CREATE TYPE ${e.name} AS ENUM (${e.values.map(v => `'${v}'`).join(', ')});
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$;`);
    }
    console.log('[Seed] ✓ ENUMS created\n');

    // ============================================================
    // 2. TABLES
    // ============================================================
    console.log('[Seed] Creating tables...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role user_role NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        registration_number VARCHAR(50) UNIQUE NOT NULL,
        vehicle_name VARCHAR(100) NOT NULL,
        model VARCHAR(100) NOT NULL,
        type VARCHAR(50) NOT NULL,
        max_load_capacity NUMERIC(10, 2) NOT NULL,
        current_odometer NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
        acquisition_cost NUMERIC(12, 2) NOT NULL,
        status vehicle_status NOT NULL DEFAULT 'Available',
        region VARCHAR(100) DEFAULT 'Global',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS drivers (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE SET NULL,
        name VARCHAR(150) NOT NULL,
        license_number VARCHAR(100) UNIQUE NOT NULL,
        license_category VARCHAR(50) NOT NULL,
        license_expiry_date DATE NOT NULL,
        contact_number VARCHAR(20) NOT NULL,
        safety_score INT DEFAULT 100 CHECK (safety_score >= 0 AND safety_score <= 100),
        status driver_status NOT NULL DEFAULT 'Available',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS trips (
        id SERIAL PRIMARY KEY,
        source VARCHAR(255) NOT NULL,
        destination VARCHAR(255) NOT NULL,
        vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
        driver_id INT NOT NULL REFERENCES drivers(id) ON DELETE RESTRICT,
        cargo_weight NUMERIC(10, 2) NOT NULL,
        planned_distance NUMERIC(10, 2) NOT NULL,
        start_odometer NUMERIC(10, 2),
        end_odometer NUMERIC(10, 2),
        fuel_consumed NUMERIC(8, 2),
        status trip_status NOT NULL DEFAULT 'Draft',
        revenue NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
        dispatched_at TIMESTAMP WITH TIME ZONE,
        completed_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS maintenance_logs (
        id SERIAL PRIMARY KEY,
        vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        description TEXT NOT NULL,
        cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
        status maintenance_status NOT NULL DEFAULT 'Open',
        logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
        resolved_date DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS fuel_logs (
        id SERIAL PRIMARY KEY,
        vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        trip_id INT REFERENCES trips(id) ON DELETE SET NULL,
        liters NUMERIC(8, 2) NOT NULL,
        cost NUMERIC(12, 2) NOT NULL,
        logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id SERIAL PRIMARY KEY,
        vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        trip_id INT REFERENCES trips(id) ON DELETE SET NULL,
        expense_type expense_type NOT NULL,
        cost NUMERIC(12, 2) NOT NULL,
        description TEXT,
        logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicle_documents (
        id SERIAL PRIMARY KEY,
        vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        document_name VARCHAR(255) NOT NULL,
        document_url TEXT NOT NULL,
        expiry_date DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('[Seed] ✓ Tables created\n');

    // ============================================================
    // 3. INDEXES
    // ============================================================
    console.log('[Seed] Creating indexes...');
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status)',
      'CREATE INDEX IF NOT EXISTS idx_vehicles_type ON vehicles(type)',
      'CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status)',
      'CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status)',
      'CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_logs(status)',
      'CREATE INDEX IF NOT EXISTS idx_trip_vehicle ON trips(vehicle_id)',
      'CREATE INDEX IF NOT EXISTS idx_trip_driver ON trips(driver_id)',
      'CREATE INDEX IF NOT EXISTS idx_fuel_vehicle ON fuel_logs(vehicle_id)',
      'CREATE INDEX IF NOT EXISTS idx_expense_vehicle ON expenses(vehicle_id)',
      'CREATE INDEX IF NOT EXISTS idx_documents_vehicle ON vehicle_documents(vehicle_id)',
    ];
    for (const idx of indexes) {
      await client.query(idx);
    }
    console.log('[Seed] ✓ Indexes created\n');

    // ============================================================
    // 4. SEED DATA
    // ============================================================
    console.log('[Seed] Seeding initial data...');

    // Check if data already exists
    const userCount = (await client.query('SELECT COUNT(*) FROM users')).rows[0].count;
    if (parseInt(userCount, 10) > 0) {
      console.log('[Seed] Data already exists. Skipping seed data.\n');
      return;
    }

    // --- Users ---
    const passwordHash = await bcrypt.hash('password123', 12);
    const usersResult = await client.query(
      `INSERT INTO users (email, password_hash, role) VALUES
        ('fleet@transitops.com', $1, 'Fleet Manager'),
        ('driver@transitops.com', $1, 'Driver'),
        ('safety@transitops.com', $1, 'Safety Officer'),
        ('finance@transitops.com', $1, 'Financial Analyst')
      RETURNING id, email, role`,
      [passwordHash]
    );
    console.log(`[Seed]   → ${usersResult.rows.length} users created`);

    // --- Vehicles ---
    const vehiclesResult = await client.query(
      `INSERT INTO vehicles (registration_number, vehicle_name, model, type, max_load_capacity, current_odometer, acquisition_cost, status, region) VALUES
        ('KA-01-1234', 'Van-01', 'Tata Ace', 'Van', 1000.00, 15000.00, 800000.00, 'Available', 'South'),
        ('KA-02-5678', 'Van-02', 'Mahindra Bolero', 'Van', 1500.00, 32000.00, 1200000.00, 'Available', 'South'),
        ('KA-03-9012', 'Truck-01', 'Tata LPT 1615', 'Truck', 10000.00, 85000.00, 3500000.00, 'Available', 'North'),
        ('KA-04-3456', 'Van-03', 'Ashok Leyland Dost', 'Van', 1250.00, 22000.00, 950000.00, 'Available', 'West'),
        ('KA-05-7890', 'Van-05', 'Mahindra Bolero', 'Van', 500.00, 5000.00, 1100000.00, 'Available', 'East'),
        ('KA-06-2345', 'Truck-02', 'Eicher Pro 2055', 'Truck', 7000.00, 45000.00, 2800000.00, 'In Shop', 'North'),
        ('KA-07-6789', 'Van-04', 'Tata Winger', 'Van', 900.00, 18000.00, 1050000.00, 'Retired', 'South')
      RETURNING id, vehicle_name`
    );
    console.log(`[Seed]   → ${vehiclesResult.rows.length} vehicles created`);

    // --- Drivers ---
    const driversResult = await client.query(
      `INSERT INTO drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) VALUES
        ('Alex Johnson', 'DL-012023-001234', 'Heavy Motor Vehicle', '2026-03-15', '+91-9876543210', 95, 'Available'),
        ('Priya Sharma', 'KA-012021-005678', 'Light Motor Vehicle', '2025-08-20', '+91-9876543211', 88, 'Available'),
        ('Rahul Verma', 'MH-012022-009012', 'Heavy Motor Vehicle', '2025-12-01', '+91-9876543212', 92, 'Available'),
        ('Sneha Patil', 'KA-012024-003456', 'Light Motor Vehicle', '2027-06-10', '+91-9876543213', 97, 'Off Duty'),
        ('Mike Chen', 'DL-012023-007890', 'Heavy Motor Vehicle', '2025-02-28', '+91-9876543214', 72, 'Suspended')
      RETURNING id, name`
    );
    console.log(`[Seed]   → ${driversResult.rows.length} drivers created`);

    console.log('\n[Seed] ✓ Seed data inserted\n');
    console.log('================================================');
    console.log('  Default Login Credentials:');
    console.log('  ─────────────────────────────────');
    console.log('  Fleet Manager:  fleet@transitops.com / password123');
    console.log('  Driver:         driver@transitops.com / password123');
    console.log('  Safety Officer: safety@transitops.com / password123');
    console.log('  Fin. Analyst:   finance@transitops.com / password123');
    console.log('================================================\n');

  } catch (err) {
    console.error('[Seed] Error:', err.message);
    console.error(err.stack);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
