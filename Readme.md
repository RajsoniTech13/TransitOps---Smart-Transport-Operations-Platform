<div align="center">

# 🚌 TransitOps — Smart Transport Operations Platform

**An enterprise-grade, full-stack fleet management SaaS built for real-world operational scale.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?style=for-the-badge&logo=postgresql)](https://postgresql.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![MIT License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## 📖 Table of Contents

- [About the Project](#about-the-project)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Core Features](#core-features)
- [Database Design](#database-design)
- [Role-Based Access Control](#role-based-access-control)
- [API Overview](#api-overview)
- [Folder Structure](#folder-structure)
- [Quick Start](#quick-start)
- [Sub-Module READMEs](#sub-module-readmes)
- [Roadmap](#roadmap)

---

## About the Project

TransitOps is a production-ready **Smart Transport Operations Platform** designed to digitize and automate the entire lifecycle of a transport fleet — from vehicle registration and driver onboarding to live trip dispatch, maintenance scheduling, fuel tracking, financial reporting, and document compliance.

Built as a monorepo, the platform comprises a **Next.js 16 / React 19 frontend** and an **Express.js + PostgreSQL backend**, both following strict enterprise architectural patterns.

> **Built for the Odoo Hackathon** — demonstrating how complex, multi-role business logic can be enforced across interdependent database entities with real-time client-side validation.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         TransitOps — System Architecture                     │
└──────────────────────────────────────────────────────────────────────────────┘

  ┌─────────────────────────────────────────────────────────────────┐
  │                    CLIENT LAYER (Browser)                        │
  │                                                                  │
  │  ┌──────────────┐   ┌──────────────┐   ┌───────────────────┐   │
  │  │ Auth Guard   │   │  Role-Based  │   │  Zustand Global   │   │
  │  │ (Route Lock) │   │  UI Filter   │   │  State (authStore) │  │
  │  └──────────────┘   └──────────────┘   └───────────────────┘   │
  │                                                                  │
  │  ┌──────────────────────────────────────────────────────────┐   │
  │  │               Next.js 16 App Router                      │   │
  │  │                                                          │   │
  │  │  app/(auth)/login          → Public login page           │   │
  │  │  app/(platform)/dashboard  → Role-filtered dashboard     │   │
  │  │  app/(platform)/vehicles   → Fleet registry              │   │
  │  │  app/(platform)/drivers    → Driver management           │   │
  │  │  app/(platform)/trips      → Trip dispatch engine        │   │
  │  │  app/(platform)/maintenance→ Maintenance scheduler       │   │
  │  │  app/(platform)/fuel       → Fuel logs                   │   │
  │  │  app/(platform)/expenses   → Expense ledger              │   │
  │  │  app/(platform)/analytics  → ROI reports + CSV export    │   │
  │  │  app/(platform)/documents  → Vehicle compliance docs     │   │
  │  │  app/(platform)/profile    → User profile management     │   │
  │  └──────────────────────────────────────────────────────────┘   │
  └─────────────────────────────────────────────────────────────────┘
                             │ HTTPS / REST
                             ▼
  ┌─────────────────────────────────────────────────────────────────┐
  │                    SERVER LAYER (Node.js)                        │
  │                                                                  │
  │  ┌─────────────────────────────────────────────────────────┐    │
  │  │           Express.js REST API (Port 5000)                │    │
  │  │                                                          │    │
  │  │  Middleware Stack:                                       │    │
  │  │  → Helmet (Security headers)                            │    │
  │  │  → CORS (Frontend origin whitelist)                     │    │
  │  │  → JWT Auth Middleware (per-route)                      │    │
  │  │  → RBAC Middleware (role enforcement)                   │    │
  │  │  → Morgan (HTTP request logging)                        │    │
  │  │  → Global Error Handler                                 │    │
  │  │                                                          │    │
  │  │  Route Modules:                                          │    │
  │  │  /api/auth        /api/users      /api/vehicles          │    │
  │  │  /api/drivers     /api/trips      /api/maintenance        │    │
  │  │  /api/fuel        /api/expenses   /api/documents          │    │
  │  │  /api/reports                                            │    │
  │  └─────────────────────────────────────────────────────────┘    │
  └─────────────────────────────────────────────────────────────────┘
                             │ SQL (pg driver)
                             ▼
  ┌─────────────────────────────────────────────────────────────────┐
  │                 DATA LAYER (PostgreSQL 15)                       │
  │                                                                  │
  │   users  →  vehicles  →  trips  →  drivers                      │
  │                      →  fuel_logs                                │
  │                      →  expenses                                 │
  │   vehicles →  maintenance_logs                                   │
  │   vehicles →  vehicle_documents                                  │
  │                                                                  │
  │   Performance Indexes on all FK columns and status ENUMs         │
  └─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend
| Category | Technology |
|---|---|
| Framework | **Next.js 16** (App Router) + **React 19** |
| Language | **TypeScript 5** |
| State Management | **Zustand 5** |
| Styling | **Tailwind CSS 4** |
| UI Components | **shadcn/ui** (Base UI primitives) |
| Forms | **React Hook Form 7** + **Zod 4** |
| Data Tables | **TanStack Table 8** |
| Animations | **Framer Motion 12** |
| Charts | **Recharts 3** |
| Date Handling | **date-fns 4** |
| Notifications | **Sonner** |
| Icons | **Lucide React** |

### Backend
| Category | Technology |
|---|---|
| Runtime | **Node.js** |
| Framework | **Express.js 4** |
| Database | **PostgreSQL 15** (native `pg` driver) |
| Authentication | **JWT** (`jsonwebtoken`) |
| Password Hashing | **bcryptjs** |
| Security | **Helmet** + **CORS** |
| PDF Generation | **PDFKit** |
| CSV Export | **csv-writer** |
| Email | **Nodemailer** |
| Logging | **Morgan** |

---

## Core Features

### 🚗 Fleet Management
- Full vehicle registry with registration, model, type, capacity, and odometer tracking
- Status lifecycle: `Available → On Trip → In Shop → Retired`
- Soft delete support for audit trail

### 👤 Driver Management
- Driver profiles linked to user accounts
- License validity tracking with configurable expiry warnings
- Safety score system (0–100) with automatic status management
- Status lifecycle: `Available → On Trip → Off Duty → Suspended`

### 🗺️ Trip Dispatch Engine
- **Complex, interdependent resource validation wizard:**
  - Prevents dispatching if vehicle is `On Trip` or `In Shop`
  - Prevents dispatching if driver is `On Trip`, `Off Duty`, or `Suspended`
  - Validates cargo weight against vehicle max load capacity
- Multi-step trip workflow: `Draft → Dispatched → Completed → Cancelled`
- Automatic status mutation cascade on vehicle and driver when a trip is dispatched/completed

### 🔧 Maintenance Scheduling
- Log maintenance work orders against specific vehicles
- Cost tracking and resolution dates
- Status: `Open → Completed`

### ⛽ Fuel & Expense Ledger
- Standalone fuel logs with liters, cost, and vehicle linkage
- Operational expense logging (Fuel, Toll, Maintenance, Other)
- Both can be optionally linked to a trip for full expense attribution

### 📊 Analytics & Reporting
- Fleet utilization charts (7-day trip volume)
- Cost breakdown visualizations
- Vehicle status donut chart
- Revenue vs. cost analysis
- CSV and PDF export

### 📋 Vehicle Document Management
- Upload and track compliance documents (insurance, permits, registration)
- Expiry date tracking with visual warnings

### 👥 Role-Based Access Control (RBAC)
- Four distinct roles with strict UI and API enforcement
- See [RBAC section](#role-based-access-control) for full matrix

---

## Database Design

> Full schema: [`postgre-sql-databse-schema.sql`](./postgre-sql-databse-schema.sql)

### Entity Relationship Overview

```
users ──────────────────────────┐
  │                             │
  └── (user_id FK) ──► drivers ─┤
                                 │
vehicles ────────────────────────┼──► trips ◄──── drivers
  │                              │
  ├──► maintenance_logs          └─────────────────────────────┐
  ├──► fuel_logs ◄──────────────── trips (optional FK)          │
  ├──► expenses ◄──────────────── trips (optional FK)           │
  └──► vehicle_documents                                        │
                                                                │
                         (All monetary/distance data flows here)┘
```

### Key Design Decisions

| Decision | Rationale |
|---|---|
| Native `pg` driver (no ORM) | Full SQL control, better performance for analytical queries |
| PostgreSQL ENUMs for statuses | Database-enforced data integrity, not just application-level |
| Soft deletes (`deleted_at`) | Audit trail compliance — data is never truly destroyed |
| Indexes on all FK + status columns | Critical for dashboard aggregation query speed |
| `RESTRICT` on trip vehicle/driver FK | Prevents orphaned trips if a vehicle/driver is deleted |
| `SET NULL` on driver's user_id | Allows account deletion without losing driver history |

---

## Role-Based Access Control

| Module | Fleet Manager | Driver | Safety Officer | Financial Analyst |
|---|:---:|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Vehicles | ✅ Read/Write | ✅ Read | ❌ | ✅ Read |
| Drivers | ✅ Read/Write | ✅ Read | ✅ Read/Write | ❌ |
| Trips | ✅ Full | ✅ Create/View | ❌ | ❌ |
| Maintenance | ✅ Full | ❌ | ❌ | ✅ Read |
| Fuel & Expenses | ✅ Full | ❌ | ❌ | ✅ Full |
| Analytics | ✅ | ❌ | ❌ | ✅ |
| Documents | ✅ Full | ❌ | ✅ View | ❌ |
| Profile | ✅ | ✅ | ✅ | ✅ |

RBAC is enforced at **three independent layers**:
1. **Database** — PostgreSQL ENUMs ensure only valid statuses are stored
2. **API** — `middleware/rbac.js` validates JWT role claims on every protected route
3. **UI** — `constants/navigation.ts` and route guards filter sidebar links and page access

---

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate and receive JWT |
| `GET` | `/api/vehicles` | List all vehicles |
| `POST` | `/api/vehicles` | Create vehicle (Fleet Manager) |
| `PUT` | `/api/vehicles/:id` | Update vehicle |
| `GET` | `/api/drivers` | List all drivers |
| `POST` | `/api/drivers` | Register new driver |
| `GET` | `/api/trips` | List all trips |
| `POST` | `/api/trips` | Create trip (validates resources) |
| `PATCH` | `/api/trips/:id/dispatch` | Dispatch trip (mutates vehicle/driver status) |
| `PATCH` | `/api/trips/:id/complete` | Complete trip (unlocks vehicle/driver) |
| `GET` | `/api/maintenance` | List maintenance logs |
| `POST` | `/api/maintenance` | Log maintenance work order |
| `GET` | `/api/fuel` | List fuel logs |
| `POST` | `/api/fuel` | Log fuel entry |
| `GET` | `/api/expenses` | List expenses |
| `POST` | `/api/expenses` | Log expense |
| `GET` | `/api/documents` | List vehicle documents |
| `GET` | `/api/reports/summary` | Aggregated analytics data |
| `GET` | `/api/reports/export/csv` | Export data as CSV |
| `GET` | `/api/health` | Server health check |

---

## Folder Structure

```
TransitOps---Smart-Transport-Operations-Platform/
│
├── 📄 Readme.md                       ← You are here (system overview)
├── 📄 postgre-sql-databse-schema.sql  ← Full PostgreSQL schema
│
├── 📁 frontend/
│   └── 📁 smarttransport/             ← Next.js application root
│       ├── 📄 README.md               ← Frontend-specific guide
│       ├── 📁 app/                    ← Next.js App Router
│       │   ├── 📁 (auth)/login        ← Public login page
│       │   └── 📁 (platform)/         ← Protected platform routes
│       │       ├── dashboard/
│       │       ├── vehicles/
│       │       ├── drivers/
│       │       ├── trips/
│       │       ├── maintenance/
│       │       ├── fuel/
│       │       ├── expenses/
│       │       ├── analytics/
│       │       ├── documents/
│       │       └── profile/
│       ├── 📁 components/             ← Shared UI components
│       │   ├── layout/                ← Sidebar, Header, Breadcrumbs
│       │   ├── shared/                ← Metric cards, EmptyState, StatusBadge
│       │   └── ui/                    ← shadcn/ui primitives
│       ├── 📁 features/               ← Business-logic feature modules
│       │   ├── authentication/
│       │   ├── dashboard/
│       │   ├── vehicles/
│       │   ├── drivers/
│       │   ├── trips/
│       │   ├── maintenance/
│       │   ├── fuel/
│       │   ├── expenses/
│       │   ├── analytics/
│       │   └── documents/
│       ├── 📁 constants/              ← RBAC config, enums, navigation
│       ├── 📁 store/                  ← Zustand global state (authStore)
│       ├── 📁 services/               ← API service layer (api.ts)
│       ├── 📁 types/                  ← Global TypeScript interfaces
│       ├── 📁 hooks/                  ← Shared custom React hooks
│       ├── 📁 lib/                    ← Utility functions (date, cn, etc.)
│       └── 📁 schemas/                ← Zod validation schemas
│
└── 📁 backend/
    ├── 📄 server.js                   ← Express app entry point
    ├── 📄 README.md                   ← Backend-specific guide
    ├── 📄 .env.example                ← Environment variables template
    ├── 📁 controllers/                ← Request handlers (business logic)
    │   ├── authController.js
    │   ├── vehicleController.js
    │   ├── driverController.js
    │   ├── tripController.js
    │   ├── maintenanceController.js
    │   ├── fuelController.js
    │   ├── expenseController.js
    │   ├── documentController.js
    │   ├── reportController.js
    │   └── userController.js
    ├── 📁 routes/                     ← Express route definitions
    ├── 📁 models/                     ← DB query functions (no ORM)
    │   ├── Vehicle.js
    │   ├── Driver.js
    │   ├── Trip.js
    │   ├── MaintenanceLog.js
    │   ├── FuelLog.js
    │   ├── Expense.js
    │   ├── VehicleDocument.js
    │   └── User.js
    ├── 📁 middleware/                 ← Auth, RBAC, error handling
    │   ├── auth.js                    ← JWT verification
    │   ├── rbac.js                    ← Role-based access control
    │   └── errorHandler.js            ← Global error formatter
    ├── 📁 config/                     ← DB connection config
    ├── 📁 utils/                      ← Helpers (email, PDF, etc.)
    └── 📁 seed/                       ← Database seed scripts
```

---

## Quick Start

> **Prerequisites:** Node.js 18+, PostgreSQL 15+, Git

### 1. Clone the repository

```bash
git clone https://github.com/RajsoniTech13/TransitOps---Smart-Transport-Operations-Platform.git
cd TransitOps---Smart-Transport-Operations-Platform
```

### 2. Set up the database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE transitops;"

# Apply the schema
psql -U postgres -d transitops -f postgre-sql-databse-schema.sql
```

### 3. Set up and run the backend

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials and JWT secret

npm install
npm run seed    # Seed demo data (optional)
npm run dev     # Starts on http://localhost:5000
```

### 4. Set up and run the frontend

```bash
cd frontend/smarttransport
npm install
npm run dev     # Starts on http://localhost:3000
```

### 5. Demo login credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Fleet Manager | `fleet@transitops.com` | `password123` |
| Driver | `driver@transitops.com` | `password123` |
| Safety Officer | `safety@transitops.com` | `password123` |
| Financial Analyst | `finance@transitops.com` | `password123` |

---

## Sub-Module READMEs

For detailed setup, architecture, and development guides for each part of the system:

| Module | README |
|---|---|
| 🖥️ **Frontend** (Next.js) | [`frontend/smarttransport/README.md`](./frontend/smarttransport/README.md) |
| ⚙️ **Backend** (Express API) | [`backend/README.md`](./backend/README.md) |

---

## Roadmap

- [ ] Connect frontend to live backend API (replace mock `services/api.ts` with real HTTP calls)
- [ ] Real-time notifications via WebSockets (driver status, trip alerts)
- [ ] Mobile-responsive PWA for driver app
- [ ] Google Maps integration for live trip tracking
- [ ] PDF report generation from the analytics dashboard
- [ ] Multi-tenant support (multiple fleet companies per deployment)
- [ ] Automated license expiry email reminders (Nodemailer already configured)
- [ ] Unit and integration test coverage

---

<div align="center">
  <strong>Built with ❤️ for enterprise fleet operations</strong><br/>
  <em>TransitOps — Making every kilometre count.</em>
</div>
