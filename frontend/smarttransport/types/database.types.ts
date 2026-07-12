// ==============================================
// TransitOps — Database Entity Types
// ==============================================
// These types mirror the PostgreSQL schema exactly.
// Property names are camelCase (frontend convention);
// the API service layer handles snake_case ↔ camelCase conversion.

import type {
  UserRole,
  VehicleStatus,
  DriverStatus,
  TripStatus,
  ExpenseType,
  MaintenanceStatus,
} from '@/constants/enums';

// ─── Base ────────────────────────────────────
export interface BaseEntity {
  id: number;
  createdAt: string; // ISO 8601 string
}

export interface TimestampedEntity extends BaseEntity {
  updatedAt: string;
}

export interface SoftDeletableEntity extends TimestampedEntity {
  deletedAt: string | null;
}

// ─── Users ───────────────────────────────────
export interface User extends SoftDeletableEntity {
  email: string;
  role: UserRole;
}

// ─── Vehicles ────────────────────────────────
export interface Vehicle extends SoftDeletableEntity {
  registrationNumber: string;
  vehicleName: string;
  model: string;
  type: string;
  maxLoadCapacity: number;
  currentOdometer: number;
  acquisitionCost: number;
  status: VehicleStatus;
  region: string;
}

// ─── Drivers ─────────────────────────────────
export interface Driver extends SoftDeletableEntity {
  userId: number | null;
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiryDate: string; // ISO date (YYYY-MM-DD)
  contactNumber: string;
  safetyScore: number; // 0–100
  status: DriverStatus;
}

// ─── Trips ───────────────────────────────────
export interface Trip extends TimestampedEntity {
  source: string;
  destination: string;
  vehicleId: number;
  driverId: number;
  cargoWeight: number;
  plannedDistance: number;
  startOdometer: number | null;
  endOdometer: number | null;
  fuelConsumed: number | null;
  status: TripStatus;
  revenue: number;
  dispatchedAt: string | null;
  completedAt: string | null;
  // Hydrated relations (populated by service layer for display)
  vehicle?: Vehicle;
  driver?: Driver;
}

// ─── Maintenance Logs ────────────────────────
export interface MaintenanceLog extends BaseEntity {
  vehicleId: number;
  description: string;
  cost: number;
  status: MaintenanceStatus;
  loggedDate: string;
  resolvedDate: string | null;
  vehicle?: Vehicle;
}

// ─── Fuel Logs ───────────────────────────────
export interface FuelLog extends BaseEntity {
  vehicleId: number;
  tripId: number | null;
  liters: number;
  cost: number;
  loggedDate: string;
  vehicle?: Vehicle;
  trip?: Trip;
}

// ─── Expenses ────────────────────────────────
export interface Expense extends BaseEntity {
  vehicleId: number;
  tripId: number | null;
  expenseType: ExpenseType;
  cost: number;
  description: string | null;
  loggedDate: string;
  vehicle?: Vehicle;
  trip?: Trip;
}

// ─── Vehicle Documents ──────────────────────
export interface VehicleDocument extends BaseEntity {
  vehicleId: number;
  documentName: string;
  documentUrl: string;
  expiryDate: string | null;
  vehicle?: Vehicle;
}
