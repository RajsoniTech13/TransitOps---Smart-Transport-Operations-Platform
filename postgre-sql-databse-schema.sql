--- ==========================================
--- 1. ENUMS & CUSTOM TYPE DEFINITIONS
--- ==========================================
CREATE TYPE user_role AS ENUM ('Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst');
CREATE TYPE vehicle_status AS ENUM ('Available', 'On Trip', 'In Shop', 'Retired');
CREATE TYPE driver_status AS ENUM ('Available', 'On Trip', 'Off Duty', 'Suspended');
CREATE TYPE trip_status AS ENUM ('Draft', 'Dispatched', 'Completed', 'Cancelled');
CREATE TYPE expense_type AS ENUM ('Fuel', 'Toll', 'Maintenance', 'Other');
CREATE TYPE maintenance_status AS ENUM ('Open', 'Completed');

--- ==========================================
--- 2. TABLES & RELATIONS
--- ==========================================

-- USERS TABLE
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete support
);

-- VEHICLES TABLE
CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    registration_number VARCHAR(50) UNIQUE NOT NULL,
    vehicle_name VARCHAR(100) NOT NULL, -- e.g., Van-05
    model VARCHAR(100) NOT NULL,        -- e.g., Mahindra Bolero
    type VARCHAR(50) NOT NULL,
    max_load_capacity NUMERIC(10, 2) NOT NULL,
    current_odometer NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    acquisition_cost NUMERIC(12, 2) NOT NULL,
    status vehicle_status NOT NULL DEFAULT 'Available',
    region VARCHAR(100) DEFAULT 'Global',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete support
);

-- DRIVERS TABLE
CREATE TABLE drivers (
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
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete support
);

-- TRIPS TABLE
CREATE TABLE trips (
    id SERIAL PRIMARY KEY,
    source VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
    driver_id INT NOT NULL REFERENCES drivers(id) ON DELETE RESTRICT,
    cargo_weight NUMERIC(10, 2) NOT NULL,
    planned_distance NUMERIC(10, 2) NOT NULL,
    start_odometer NUMERIC(10, 2), 
    end_odometer NUMERIC(10, 2),   
    fuel_consumed NUMERIC(8, 2),   -- Logged at step 6 of the workflow
    status trip_status NOT NULL DEFAULT 'Draft',
    revenue NUMERIC(12, 2) NOT NULL DEFAULT 0.00, 
    dispatched_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- MAINTENANCE LOGS TABLE
CREATE TABLE maintenance_logs (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status maintenance_status NOT NULL DEFAULT 'Open',
    logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
    resolved_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- FUEL LOGS TABLE (For standalone refueling outside of direct trip completion)
CREATE TABLE fuel_logs (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    trip_id INT REFERENCES trips(id) ON DELETE SET NULL,
    liters NUMERIC(8, 2) NOT NULL,
    cost NUMERIC(12, 2) NOT NULL,
    logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- OTHER EXPENSES TABLE
CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    trip_id INT REFERENCES trips(id) ON DELETE SET NULL,
    expense_type expense_type NOT NULL,
    cost NUMERIC(12, 2) NOT NULL,
    description TEXT,
    logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

--- ==========================================
--- 3. BONUS FEATURES: VEHICLE DOCUMENTS
--- ==========================================
CREATE TABLE vehicle_documents (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    document_name VARCHAR(255) NOT NULL,
    document_url TEXT NOT NULL,
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

--- ==========================================
--- 4. PERFORMANCE INDEXES 
--- ==========================================
-- Core Status Indexes
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_type ON vehicles(type);
CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_maintenance_status ON maintenance_logs(status);

-- Foreign Key / Relational Indexes (Crucial for Dashboard Speed)
CREATE INDEX idx_trip_vehicle ON trips(vehicle_id);
CREATE INDEX idx_trip_driver ON trips(driver_id);
CREATE INDEX idx_fuel_vehicle ON fuel_logs(vehicle_id);
CREATE INDEX idx_expense_vehicle ON expenses(vehicle_id);
CREATE INDEX idx_documents_vehicle ON vehicle_documents(vehicle_id);