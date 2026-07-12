// ==============================================
// TransitOps — Application Constants: Enums
// ==============================================
// These mirror the PostgreSQL ENUM types exactly.
// Used throughout the app for type safety and UI rendering.

export const USER_ROLES = [
  'Fleet Manager',
  'Driver',
  'Safety Officer',
  'Financial Analyst',
] as const;

export const VEHICLE_STATUSES = [
  'Available',
  'On Trip',
  'In Shop',
  'Retired',
] as const;

export const DRIVER_STATUSES = [
  'Available',
  'On Trip',
  'Off Duty',
  'Suspended',
] as const;

export const TRIP_STATUSES = [
  'Draft',
  'Dispatched',
  'Completed',
  'Cancelled',
] as const;

export const EXPENSE_TYPES = [
  'Fuel',
  'Toll',
  'Maintenance',
  'Other',
] as const;

export const MAINTENANCE_STATUSES = [
  'Open',
  'Completed',
] as const;

export const VEHICLE_TYPES = [
  'Truck',
  'Van',
  'Bus',
  'SUV',
  'Mini Truck',
  'Tanker',
  'Trailer',
  'Pickup',
] as const;

export const LICENSE_CATEGORIES = [
  'LMV',
  'HMV',
  'HGMV',
  'HTV',
  'LTV',
] as const;

export const REGIONS = [
  'North',
  'South',
  'East',
  'West',
  'Central',
] as const;

// Derive TypeScript types from const arrays
export type UserRole = (typeof USER_ROLES)[number];
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];
export type DriverStatus = (typeof DRIVER_STATUSES)[number];
export type TripStatus = (typeof TRIP_STATUSES)[number];
export type ExpenseType = (typeof EXPENSE_TYPES)[number];
export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];
export type VehicleType = (typeof VEHICLE_TYPES)[number];
export type LicenseCategory = (typeof LICENSE_CATEGORIES)[number];
export type Region = (typeof REGIONS)[number];
