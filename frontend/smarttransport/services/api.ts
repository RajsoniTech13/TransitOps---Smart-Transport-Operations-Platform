// ==============================================
// TransitOps — API Service Layer (Service Pattern)
// ==============================================
// All methods emulate actual asynchronous fetch calls with network delay.
// Mutates state in-memory to persist changes across UI updates.

import type { User, Vehicle, Driver, Trip, MaintenanceLog, Expense, FuelLog, Document } from '@/types';
import { 
  mockUsers, 
  mockVehicles, 
  mockDrivers, 
  mockTrips, 
  mockMaintenanceLogs, 
  mockExpenses, 
  mockFuelLogs, 
  mockDocuments 
} from './mockData';

// Simulated network delay helper
const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Stateful references so CRUD updates propagate globally in-memory during session runtime
let vehiclesDb = [...mockVehicles];
let driversDb = [...mockDrivers];
let tripsDb = [...mockTrips];
let maintenanceDb = [...mockMaintenanceLogs];
let expensesDb = [...mockExpenses];
let fuelLogsDb = [...mockFuelLogs];
let documentsDb = [...mockDocuments];

export const apiService = {
  // ─── Authentication ──────────────────────────────────
  async login(email: string, password?: string): Promise<User> {
    await delay(800);
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      throw new Error('User not found. Please use admin@transitops.com');
    }
    // Hardcoded password validation for demonstration
    if (password && password !== 'password') {
      throw new Error('Incorrect password. Try "password".');
    }
    return user;
  },

  // ─── Vehicles CRUD ────────────────────────────────────
  async getVehicles(): Promise<Vehicle[]> {
    await delay(300);
    return [...vehiclesDb];
  },

  async createVehicle(payload: Omit<Vehicle, 'id'>): Promise<Vehicle> {
    await delay(400);
    const newVehicle: Vehicle = {
      ...payload,
      id: `veh_${Date.now()}`,
    };
    vehiclesDb.push(newVehicle);
    return newVehicle;
  },

  async updateVehicle(id: string, payload: Partial<Vehicle>): Promise<Vehicle> {
    await delay(400);
    const idx = vehiclesDb.findIndex(v => v.id === id);
    if (idx === -1) throw new Error('Vehicle not found');
    vehiclesDb[idx] = { ...vehiclesDb[idx], ...payload };
    return vehiclesDb[idx];
  },

  async deleteVehicle(id: string): Promise<boolean> {
    await delay(300);
    vehiclesDb = vehiclesDb.filter(v => v.id !== id);
    return true;
  },

  // ─── Drivers CRUD ─────────────────────────────────────
  async getDrivers(): Promise<Driver[]> {
    await delay(300);
    return [...driversDb];
  },

  async createDriver(payload: Omit<Driver, 'id'>): Promise<Driver> {
    await delay(400);
    const newDriver: Driver = {
      ...payload,
      id: `drv_${Date.now()}`,
    };
    driversDb.push(newDriver);
    return newDriver;
  },

  async updateDriver(id: string, payload: Partial<Driver>): Promise<Driver> {
    await delay(400);
    const idx = driversDb.findIndex(d => d.id === id);
    if (idx === -1) throw new Error('Driver not found');
    driversDb[idx] = { ...driversDb[idx], ...payload };
    return driversDb[idx];
  },

  async deleteDriver(id: string): Promise<boolean> {
    await delay(300);
    driversDb = driversDb.filter(d => d.id !== id);
    return true;
  },

  // ─── Trips CRUD & Allocation ──────────────────────────
  async getTrips(): Promise<Trip[]> {
    await delay(400);
    return [...tripsDb];
  },

  async dispatchTrip(payload: Omit<Trip, 'id' | 'status'>): Promise<Trip> {
    await delay(600);
    
    // Safety & Capacity Validations
    const vehicle = vehiclesDb.find(v => v.id === payload.vehicleId);
    if (!vehicle) throw new Error('Selected vehicle not found');
    if (vehicle.status !== 'Available') throw new Error('Vehicle is currently not available');
    if (payload.cargoWeight > vehicle.maxLoadCapacity) {
      throw new Error(`Cargo weight exceeds vehicle's maximum load limit of ${vehicle.maxLoadCapacity} kg`);
    }

    const driver = driversDb.find(d => d.id === payload.driverId);
    if (!driver) throw new Error('Selected driver not found');
    if (driver.status !== 'Available') throw new Error('Driver is currently not available');

    // Make Allocation Mutating modifications
    const newTrip: Trip = {
      ...payload,
      id: `trp_${Date.now()}`,
      status: 'Active',
      startedAt: new Date().toISOString(),
    };

    // Update statuses
    vehicle.status = 'On Trip';
    driver.status = 'Active';

    tripsDb.push(newTrip);
    return newTrip;
  },

  async updateTripStatus(id: string, status: Trip['status']): Promise<Trip> {
    await delay(400);
    const trip = tripsDb.find(t => t.id === id);
    if (!trip) throw new Error('Trip not found');

    const prevStatus = trip.status;
    trip.status = status;

    if (status === 'Completed' || status === 'Cancelled') {
      trip.completedAt = new Date().toISOString();
      
      // Release vehicle and driver back to Available
      const vehicle = vehiclesDb.find(v => v.id === trip.vehicleId);
      if (vehicle) vehicle.status = 'Available';

      const driver = driversDb.find(d => d.id === trip.driverId);
      if (driver) driver.status = 'Available';
    }

    return trip;
  },

  // ─── Maintenance Logs ─────────────────────────────────
  async getMaintenanceLogs(): Promise<MaintenanceLog[]> {
    await delay(300);
    return [...maintenanceDb];
  },

  async createMaintenanceLog(payload: Omit<MaintenanceLog, 'id'>): Promise<MaintenanceLog> {
    await delay(400);
    const newLog: MaintenanceLog = {
      ...payload,
      id: `mnt_${Date.now()}`,
    };
    maintenanceDb.push(newLog);

    // If logged vehicle needs repair, update status
    const vehicle = vehiclesDb.find(v => v.id === payload.vehicleId);
    if (vehicle && (payload.status === 'In Progress' || payload.status === 'Scheduled')) {
      vehicle.status = 'In Shop';
    }

    return newLog;
  },

  // ─── Fuel Logs ────────────────────────────────────────
  async getFuelLogs(): Promise<FuelLog[]> {
    await delay(300);
    return [...fuelLogsDb];
  },

  async createFuelLog(payload: Omit<FuelLog, 'id'>): Promise<FuelLog> {
    await delay(400);
    const newLog: FuelLog = {
      ...payload,
      id: `fuel_${Date.now()}`,
    };
    fuelLogsDb.push(newLog);

    // Update vehicle mileage/odometer
    const vehicle = vehiclesDb.find(v => v.id === payload.vehicleId);
    if (vehicle && payload.odometer > vehicle.odometer) {
      vehicle.odometer = payload.odometer;
    }

    return newLog;
  },

  // ─── Expenses ─────────────────────────────────────────
  async getExpenses(): Promise<Expense[]> {
    await delay(300);
    return [...expensesDb];
  },

  async createExpense(payload: Omit<Expense, 'id'>): Promise<Expense> {
    await delay(400);
    const newExpense: Expense = {
      ...payload,
      id: `exp_${Date.now()}`,
    };
    expensesDb.push(newExpense);
    return newExpense;
  },

  // ─── Documents ────────────────────────────────────────
  async getDocuments(): Promise<Document[]> {
    await delay(300);
    return [...documentsDb];
  },

  async createDocument(payload: Omit<Document, 'id'>): Promise<Document> {
    await delay(400);
    const newDoc: Document = {
      ...payload,
      id: `doc_${Date.now()}`,
    };
    documentsDb.push(newDoc);
    return newDoc;
  },
};
