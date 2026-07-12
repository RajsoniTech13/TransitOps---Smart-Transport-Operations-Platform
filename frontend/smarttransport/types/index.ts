// ==============================================
// TransitOps — Global TypeScript Types
// ==============================================

export type UserRole = 'Fleet Manager' | 'Driver' | 'Safety Officer' | 'Financial Analyst';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  vehicleName: string;
  registrationNumber: string;
  type: string;
  maxLoadCapacity: number; // in kg
  status: 'Available' | 'On Trip' | 'In Shop' | 'Retired';
  odometer: number; // in km
  make: string;
  model: string;
  year: number;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseExpiryDate: string;
  status: 'Available' | 'Active' | 'Suspended';
  safetyScore: number; // 0 to 100
  phone: string;
  email: string;
}

export interface Trip {
  id: string;
  source: string;
  destination: string;
  plannedDistance: number; // in km
  cargoWeight: number; // in kg
  revenue: number; // in INR
  status: 'Pending' | 'Active' | 'Completed' | 'Cancelled';
  vehicleId: string;
  driverId: string;
  startedAt?: string;
  completedAt?: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  description: string;
  cost: number;
  loggedDate: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
  type: 'Preventative' | 'Repair';
}

export interface Expense {
  id: string;
  tripId?: string;
  category: 'Fuel' | 'Toll' | 'Maintenance' | 'Permit' | 'Other';
  cost: number;
  loggedDate: string;
  description: string;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  volume: number; // in liters
  cost: number;
  loggedDate: string;
  odometer: number;
}

export interface Document {
  id: string;
  title: string;
  type: 'License' | 'Permit' | 'Insurance' | 'Tax';
  expiryDate: string;
  status: 'Valid' | 'Expiring Soon' | 'Expired';
  entityId: string; // Driver or Vehicle ID
  entityType: 'Driver' | 'Vehicle';
  fileUrl?: string;
}
