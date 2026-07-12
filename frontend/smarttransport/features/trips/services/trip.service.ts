// ==============================================
// TransitOps — Trip Service (Mocked)
// ==============================================

import { MOCK_TRIPS, MOCK_VEHICLES, MOCK_DRIVERS } from '@/data/seed';
import type { Trip, Vehicle, Driver } from '@/types/database.types';
import type { TripStatus } from '@/constants/enums';
import type { TripFormData, TripCompleteData } from '../schemas/trip.schemas';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import { driverService } from '@/features/drivers/services/driver.service';

const trips: Trip[] = MOCK_TRIPS.map(t => ({
  ...t,
  status: t.status as TripStatus,
}));

export type TripWithRelations = Trip & {
  vehicle?: Vehicle;
  driver?: Driver;
};

// Helper to hydrate relations (simulate SQL JOIN)
const hydrateTrip = async (trip: Trip): Promise<TripWithRelations> => {
  try {
    const vehicle = await vehicleService.getById(trip.vehicleId);
    const driver = await driverService.getById(trip.driverId);
    return { ...trip, vehicle, driver };
  } catch (e) {
    // If relations are missing in mock data
    return trip;
  }
};

export const tripService = {
  async getAll(): Promise<TripWithRelations[]> {
    await new Promise(resolve => setTimeout(resolve, 600));
    // Hydrate all trips
    return Promise.all(trips.map(hydrateTrip));
  },

  async getById(id: number): Promise<TripWithRelations> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const trip = trips.find(t => t.id === id);
    if (!trip) throw new Error('Trip not found');
    return hydrateTrip(trip);
  },

  async getAvailableVehicles(): Promise<Vehicle[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const allVehicles = await vehicleService.getAll();
    return allVehicles.filter(v => v.status === 'Available');
  },

  async getAvailableDrivers(): Promise<Driver[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const allDrivers = await driverService.getAll();
    return allDrivers.filter(d => d.status === 'Available');
  },

  // State Machine Transitions
  async dispatchTrip(data: TripFormData): Promise<TripWithRelations> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const vehicle = await vehicleService.getById(data.vehicleId);
    
    // Business Rule Validation: Capacity
    if (data.cargoWeight > vehicle.maxLoadCapacity) {
      throw new Error(`Cargo weight exceeds vehicle capacity (\${vehicle.maxLoadCapacity} kg)`);
    }

    const newTrip: Trip = {
      ...data,
      id: Math.max(...trips.map(t => t.id)) + 1,
      startOdometer: vehicle.currentOdometer,
      endOdometer: null,
      fuelConsumed: null,
      status: 'Dispatched' as TripStatus,
      dispatchedAt: new Date().toISOString(),
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    trips.push(newTrip);

    // Update relations status
    await vehicleService.updateStatus(newTrip.vehicleId, 'On Trip');
    await driverService.updateStatus(newTrip.driverId, 'On Trip');

    return hydrateTrip(newTrip);
  },

  async completeTrip(id: number, data: TripCompleteData): Promise<TripWithRelations> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const index = trips.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Trip not found');
    const trip = trips[index];

    if (trip.status !== 'Dispatched') {
      throw new Error('Only dispatched trips can be completed');
    }

    // Update trip
    trips[index] = {
      ...trip,
      status: 'Completed' as TripStatus,
      endOdometer: data.endOdometer,
      fuelConsumed: data.fuelConsumed,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Release vehicle & driver
    await vehicleService.updateStatus(trip.vehicleId, 'Available');
    await driverService.updateStatus(trip.driverId, 'Available');
    
    // Update vehicle odometer
    await vehicleService.update(trip.vehicleId, { currentOdometer: data.endOdometer } as any);

    return hydrateTrip(trips[index]);
  },

  async cancelTrip(id: number): Promise<TripWithRelations> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const index = trips.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Trip not found');
    const trip = trips[index];

    if (trip.status === 'Completed') {
      throw new Error('Completed trips cannot be cancelled');
    }

    trips[index] = {
      ...trip,
      status: 'Cancelled' as TripStatus,
      updatedAt: new Date().toISOString(),
    };

    // Release vehicle & driver if it was dispatched
    if (trip.status === 'Dispatched') {
      await vehicleService.updateStatus(trip.vehicleId, 'Available');
      await driverService.updateStatus(trip.driverId, 'Available');
    }

    return hydrateTrip(trips[index]);
  }
};
