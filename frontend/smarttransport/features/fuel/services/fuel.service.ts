// ==============================================
// TransitOps — Fuel Service (Mocked)
// ==============================================

import { MOCK_FUEL_LOGS } from '@/data/seed';
import type { FuelLog, Vehicle, Trip } from '@/types/database.types';
import type { FuelFormData } from '../schemas/fuel.schemas';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import { tripService } from '@/features/trips/services/trip.service';

const fuelLogs = [...MOCK_FUEL_LOGS];

export type FuelLogWithRelations = FuelLog & {
  vehicle?: Vehicle;
  trip?: Trip;
};

const hydrateFuelLog = async (log: FuelLog): Promise<FuelLogWithRelations> => {
  try {
    const vehicle = await vehicleService.getById(log.vehicleId);
    let trip = undefined;
    if (log.tripId) {
      try {
        // use getById which might return TripWithRelations, so we typecast or extract base Trip
        const tripData = await tripService.getById(log.tripId);
        trip = tripData;
      } catch (e) {
        // trip might not exist
      }
    }
    return { ...log, vehicle, trip };
  } catch (e) {
    return log;
  }
};

export const fuelService = {
  async getAll(): Promise<FuelLogWithRelations[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return Promise.all(fuelLogs.map(hydrateFuelLog));
  },

  async getByVehicleId(vehicleId: number): Promise<FuelLogWithRelations[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const logs = fuelLogs.filter(l => l.vehicleId === vehicleId);
    return Promise.all(logs.map(hydrateFuelLog));
  },

  async create(data: FuelFormData): Promise<FuelLogWithRelations> {
    await new Promise(resolve => setTimeout(resolve, 700));
    
    // Validate vehicle exists
    await vehicleService.getById(data.vehicleId);

    const newLog: FuelLog = {
      ...data,
      id: Math.max(...fuelLogs.map(l => l.id)) + 1,
      tripId: data.tripId || null,
      loggedDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    
    fuelLogs.push(newLog);

    return hydrateFuelLog(newLog);
  }
};
