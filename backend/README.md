<div align="center">

# ⚙️ TransitOps — Backend API

**Node.js · Express.js · PostgreSQL 15 · JWT**

The RESTful API server powering the TransitOps Smart Transport Operations Platform.

[← Back to Root README](../Readme.md) · [Frontend README →](../frontend/smarttransport/README.md)

</div>

---

## 📖 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Authentication & Authorization](#authentication--authorization)
- [API Reference](#api-reference)
- [Middleware Stack](#middleware-stack)
- [Business Logic Highlights](#business-logic-highlights)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Seed Data](#seed-data)
- [Error Handling](#error-handling)

---

## Overview

The TransitOps backend is a **RESTful API server** built with Express.js and PostgreSQL. It implements:

- **JWT-based stateless authentication** with role claims embedded in the token
- **Three-layer RBAC** enforced at the middleware level on every protected route
- **Complex trip dispatch logic** with transactional status mutations across vehicles, drivers, and trips
- **Analytical reporting** with aggregate SQL queries for fleet KPIs, cost breakdowns, and ROI metrics
- **CSV and PDF export** for operational reports
- **Soft deletes** for full audit trail compliance across all core entities

---

## Tech Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js 4 |
| Database | PostgreSQL 15 |
| DB Driver | `pg` (native, no ORM) |
| Authentication | JWT (`jsonwebtoken`) |
| Password Hashing | `bcryptjs` |
| Security Headers | `helmet` |
| CORS | `cors` |
| HTTP Logging | `morgan` |
| PDF Generation | `pdfkit` |
| CSV Export | `csv-writer` |
| Email | `nodemailer` |
| Env Config | `dotenv` |

---

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    Express.js Server (Port 5000)               │
│                                                                │
│   Incoming Request                                             │
│        │                                                       │
│        ▼                                                       │
│   ┌────────────┐    ┌───────────┐    ┌─────────────────────┐  │
│   │  helmet()  │ → │  cors()   │ → │  express.json()      │  │
│   └────────────┘    └───────────┘    └─────────────────────┘  │
│        │                                                       │
│        ▼                                                       │
│   ┌─────────────────────────────┐                             │
│   │   Route Dispatcher          │                             │
│   │   /api/auth     → authRoutes│                             │
│   │   /api/vehicles → ...       │                             │
│   │   /api/drivers  → ...       │                             │
│   │   /api/trips    → ...       │                             │
│   │   /api/...                  │                             │
│   └─────────────────────────────┘                             │
│        │                                                       │
│        ▼                                                       │
│   ┌──────────────────┐   ┌──────────────────┐                 │
│   │  middleware/      │   │  middleware/      │                 │
│   │  auth.js         │   │  rbac.js          │                 │
│   │  (JWT verify)    │   │  (role check)     │                 │
│   └──────────────────┘   └──────────────────┘                 │
│        │                                                       │
│        ▼                                                       │
│   ┌──────────────────────┐                                     │
│   │   controllers/        │                                     │
│   │   (Business logic)    │                                     │
│   └──────────────────────┘                                     │
│        │                                                       │
│        ▼                                                       │
│   ┌──────────────────────┐                                     │
│   │   models/             │  ← Raw SQL queries via `pg`         │
│   │   (DB query layer)    │                                     │
│   └──────────────────────┘                                     │
│        │                                                       │
│        ▼                                                       │
│   ┌──────────────────────┐                                     │
│   │   PostgreSQL 15       │                                     │
│   └──────────────────────┘                                     │
│        │                                                       │
│        ▼                                                       │
│   ┌──────────────────────────────────────┐                     │
│   │  middleware/errorHandler.js           │                     │
│   │  (Global error formatter → JSON)      │                     │
│   └──────────────────────────────────────┘                     │
└────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
backend/
│
├── server.js                    ← Entry point — boots Express, registers routes
├── .env.example                 ← All required environment variables (copy to .env)
├── package.json
│
├── config/
│   └── db.js                    ← PostgreSQL pool configuration (pg.Pool)
│
├── middleware/
│   ├── auth.js                  ← JWT extraction + verification middleware
│   ├── rbac.js                  ← Role-based access control factory middleware
│   └── errorHandler.js          ← Global error handler (formats error → JSON)
│
├── routes/
│   ├── auth.js                  ← POST /api/auth/login
│   ├── users.js                 ← GET/PUT /api/users
│   ├── vehicles.js              ← CRUD /api/vehicles
│   ├── drivers.js               ← CRUD /api/drivers
│   ├── trips.js                 ← CRUD + dispatch/complete /api/trips
│   ├── maintenance.js           ← CRUD /api/maintenance
│   ├── fuel.js                  ← CRUD /api/fuel
│   ├── expenses.js              ← CRUD /api/expenses
│   ├── documents.js             ← CRUD /api/documents
│   └── reports.js               ← GET /api/reports (summary + export)
│
├── controllers/
│   ├── authController.js        ← login logic (bcrypt compare + JWT sign)
│   ├── vehicleController.js     ← Vehicle CRUD handlers
│   ├── driverController.js      ← Driver CRUD + status management
│   ├── tripController.js        ← Trip lifecycle (create, dispatch, complete)
│   ├── maintenanceController.js ← Maintenance work order management
│   ├── fuelController.js        ← Fuel log handlers
│   ├── expenseController.js     ← Expense handlers
│   ├── documentController.js    ← Vehicle document handlers
│   ├── reportController.js      ← Analytics aggregations + CSV/PDF export
│   └── userController.js        ← User profile management
│
├── models/
│   ├── User.js                  ← findByEmail, findById, create, updatePassword
│   ├── Vehicle.js               ← findAll, findById, create, update, softDelete
│   ├── Driver.js                ← findAll, findById, create, update, getExpiring
│   ├── Trip.js                  ← findAll, findById, create, dispatch, complete
│   ├── MaintenanceLog.js        ← findAll, findByVehicle, create, resolve
│   ├── FuelLog.js               ← findAll, findByVehicle, create
│   ├── Expense.js               ← findAll, findByVehicle, create
│   └── VehicleDocument.js       ← findByVehicle, create, delete
│
├── utils/
│   ├── email.js                 ← Nodemailer license expiry alert sender
│   ├── pdf.js                   ← PDFKit report generator
│   └── csv.js                   ← csv-writer export helper
│
└── seed/
    └── seed.js                  ← Inserts demo users, vehicles, drivers, trips
```

---

## Database Schema

> Full schema: [`../postgre-sql-databse-schema.sql`](../postgre-sql-databse-schema.sql)

### Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | Platform user accounts | `email`, `password_hash`, `role` (ENUM) |
| `vehicles` | Fleet asset registry | `registration_number`, `status` (ENUM), `current_odometer` |
| `drivers` | Driver profiles | `license_number`, `license_expiry_date`, `safety_score`, `status` (ENUM) |
| `trips` | Trip lifecycle records | `vehicle_id`, `driver_id`, `status` (ENUM), `cargo_weight`, `revenue` |
| `maintenance_logs` | Work orders against vehicles | `vehicle_id`, `cost`, `status` (ENUM) |
| `fuel_logs` | Fuel consumption records | `vehicle_id`, `trip_id` (optional), `liters`, `cost` |
| `expenses` | Operational cost records | `vehicle_id`, `trip_id` (optional), `expense_type` (ENUM), `cost` |
| `vehicle_documents` | Compliance document vault | `vehicle_id`, `document_name`, `expiry_date` |

### PostgreSQL ENUMs (database-level integrity)

```sql
user_role        → 'Fleet Manager' | 'Driver' | 'Safety Officer' | 'Financial Analyst'
vehicle_status   → 'Available' | 'On Trip' | 'In Shop' | 'Retired'
driver_status    → 'Available' | 'On Trip' | 'Off Duty' | 'Suspended'
trip_status      → 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled'
expense_type     → 'Fuel' | 'Toll' | 'Maintenance' | 'Other'
maintenance_status → 'Open' | 'Completed'
```

---

## Authentication & Authorization

### Login Flow

```
POST /api/auth/login
  Body: { email, password }
       │
       ▼
  User.findByEmail(email)
       │
       ▼
  bcrypt.compare(password, user.password_hash)
       │
       ▼
  jwt.sign({ userId, email, role }, JWT_SECRET, { expiresIn: '24h' })
       │
       ▼
  Response: { token, user: { id, email, role } }
```

### JWT Middleware (`middleware/auth.js`)

All protected routes run through `verifyToken`:
```
Authorization: Bearer <token>
       │
       ▼
jwt.verify(token, JWT_SECRET)
       │
       ▼
req.user = { userId, email, role }  ← injected for downstream use
```

### RBAC Middleware (`middleware/rbac.js`)

Role access is defined per-route:
```javascript
router.post('/vehicles', verifyToken, authorize('Fleet Manager'), createVehicle);
router.get('/vehicles', verifyToken, authorize('Fleet Manager', 'Driver', 'Financial Analyst'), getVehicles);
```

The `authorize(...roles)` factory checks `req.user.role` against the allowed list and returns 403 if denied.

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | None | `{email, password}` | Login + get JWT |

### Vehicles

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/vehicles` | JWT | FM, Driver, FA | List all (non-deleted) vehicles |
| `GET` | `/api/vehicles/:id` | JWT | FM, Driver, FA | Get vehicle by ID |
| `POST` | `/api/vehicles` | JWT | FM | Create vehicle |
| `PUT` | `/api/vehicles/:id` | JWT | FM | Update vehicle |
| `DELETE` | `/api/vehicles/:id` | JWT | FM | Soft delete vehicle |

### Drivers

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/drivers` | JWT | FM, Driver, SO | List all drivers |
| `GET` | `/api/drivers/:id` | JWT | FM, Driver, SO | Get driver by ID |
| `POST` | `/api/drivers` | JWT | FM | Register new driver |
| `PUT` | `/api/drivers/:id` | JWT | FM | Update driver |
| `DELETE` | `/api/drivers/:id` | JWT | FM | Soft delete driver |

### Trips

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/trips` | JWT | FM, Driver | List all trips |
| `GET` | `/api/trips/:id` | JWT | FM, Driver | Get trip details |
| `POST` | `/api/trips` | JWT | FM, Driver | Create trip (validates resources) |
| `PATCH` | `/api/trips/:id/dispatch` | JWT | FM | Dispatch trip → mutates vehicle + driver status |
| `PATCH` | `/api/trips/:id/complete` | JWT | FM | Complete trip → unlocks vehicle + driver |
| `PATCH` | `/api/trips/:id/cancel` | JWT | FM | Cancel trip |

### Maintenance

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/maintenance` | JWT | FM, FA | List work orders |
| `POST` | `/api/maintenance` | JWT | FM | Log work order |
| `PUT` | `/api/maintenance/:id` | JWT | FM | Update / resolve work order |

### Fuel Logs

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/fuel` | JWT | FM, FA | List fuel logs |
| `POST` | `/api/fuel` | JWT | FM, FA | Log fuel entry |

### Expenses

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/expenses` | JWT | FM, FA | List operational expenses |
| `POST` | `/api/expenses` | JWT | FM, FA | Log expense entry |

### Documents

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/documents` | JWT | FM, SO | List vehicle documents |
| `POST` | `/api/documents` | JWT | FM | Upload document record |
| `DELETE` | `/api/documents/:id` | JWT | FM | Remove document |

### Reports & Analytics

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/reports/summary` | JWT | FM, FA | Fleet KPIs + cost breakdown |
| `GET` | `/api/reports/fleet-utilization` | JWT | FM, FA | 7-day trip volume data |
| `GET` | `/api/reports/export/csv` | JWT | FM, FA | Export report as CSV |
| `GET` | `/api/health` | None | - | Server health check |

---

## Middleware Stack

### Request Pipeline (every request)

```
helmet()           → Sets 14 security HTTP headers
cors()             → Restricts to FRONTEND_URL origin
express.json()     → Parse JSON body (10mb limit)
morgan('dev')      → Log HTTP requests (dev only)
```

### Protected Route Pipeline

```
verifyToken       → Decode + validate JWT → inject req.user
authorize(roles)  → Check req.user.role against allowed list
controller        → Execute business logic
errorHandler      → Catch any thrown errors → format as JSON
```

### Error Response Format

All errors are formatted consistently:
```json
{
  "success": false,
  "message": "Human-readable error description",
  "error": "TECHNICAL_ERROR_CODE"
}
```

---

## Business Logic Highlights

### Trip Dispatch — Status Cascade

When `PATCH /api/trips/:id/dispatch` is called, the controller:
1. Validates the trip is in `Draft` status
2. Validates the vehicle is `Available` (not `On Trip` or `In Shop` or `Retired`)
3. Validates the driver is `Available` (not `On Trip`, `Off Duty`, or `Suspended`)
4. Validates `cargo_weight <= vehicle.max_load_capacity`
5. **Atomically** updates in one transaction:
   - `trips.status` → `'Dispatched'`
   - `vehicles.status` → `'On Trip'`
   - `drivers.status` → `'On Trip'`
   - Sets `trips.dispatched_at` timestamp

When `PATCH /api/trips/:id/complete` is called:
1. Logs `end_odometer`, `fuel_consumed`
2. Updates `trips.status` → `'Completed'`
3. Updates `vehicles.status` → `'Available'`, updates `current_odometer`
4. Updates `drivers.status` → `'Available'`
5. Sets `trips.completed_at` timestamp

### Driver Safety Score

The safety score (0–100) is automatically decremented on:
- License expiry violations
- Trip incidents (when manually logged)
- Suspended drivers are blocked from dispatch

### License Expiry Warnings

The system checks for drivers whose license expires within `LICENSE_EXPIRY_WARNING_DAYS` (default: 30 days) and:
- Returns them flagged in the dashboard alerts panel
- Can trigger email alerts via Nodemailer (configured)

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm 9+

### Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your values (see Environment Variables below)
nano .env
```

### Running the Server

```bash
# Development mode (auto-restarts on file changes)
npm run dev

# Production mode
npm start
```

Server will start on **http://localhost:5000**

### Health Check
```bash
curl http://localhost:5000/api/health
# → { "status": "ok", "timestamp": "..." }
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
# Server
PORT=5000
NODE_ENV=development

# PostgreSQL Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=transitops
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password_here

# JWT
JWT_SECRET=change_this_to_a_very_long_random_string_min_32_chars
JWT_EXPIRES_IN=24h

# SMTP (for license expiry email alerts)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# CORS
FRONTEND_URL=http://localhost:3000

# Business Rules
LICENSE_EXPIRY_WARNING_DAYS=30
```

> **Security:** Never commit your real `.env` file. The `.gitignore` already excludes it.

---

## Database Setup

### 1. Create the database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE transitops;
\q
```

### 2. Apply the schema

```bash
psql -U postgres -d transitops -f ../postgre-sql-databse-schema.sql
```

### 3. Verify tables were created

```bash
psql -U postgres -d transitops -c "\dt"
```

You should see: `users`, `vehicles`, `drivers`, `trips`, `maintenance_logs`, `fuel_logs`, `expenses`, `vehicle_documents`

---

## Seed Data

The seed script populates demo data for all four user roles:

```bash
npm run seed
```

This creates:
- **4 demo users** (one per role) with hashed passwords
- **10 vehicles** with mixed statuses
- **8 drivers** with realistic license data
- **15 trips** across all status states
- Sample maintenance logs, fuel logs, expenses

### Demo credentials after seeding:

| Role | Email | Password |
|---|---|---|
| Fleet Manager | `fleet@transitops.com` | `password123` |
| Driver | `driver@transitops.com` | `password123` |
| Safety Officer | `safety@transitops.com` | `password123` |
| Financial Analyst | `finance@transitops.com` | `password123` |

---

## Error Handling

The `middleware/errorHandler.js` catches all unhandled errors from controllers and formats them as clean JSON:

```javascript
// Throwing an error in a controller:
throw new Error('Vehicle is currently On Trip and cannot be dispatched.');

// Becomes this API response:
{
  "success": false,
  "message": "Vehicle is currently On Trip and cannot be dispatched.",
  "statusCode": 400
}
```

HTTP status codes are determined by error type:
- `400` — Bad Request / validation failure
- `401` — Unauthorized (invalid/missing token)
- `403` — Forbidden (insufficient role)
- `404` — Resource not found
- `409` — Conflict (duplicate registration number, etc.)
- `500` — Internal server error

---

<div align="center">
  <em>Part of the TransitOps monorepo — <a href="../Readme.md">View system architecture →</a></em>
</div>
