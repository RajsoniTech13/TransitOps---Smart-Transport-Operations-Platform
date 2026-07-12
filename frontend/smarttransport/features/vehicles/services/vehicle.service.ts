// ==============================================
// TransitOps — Vehicle Service (Mocked)
// ==============================================

import { MOCK_VEHICLES } from '@/data/seed';
import type { Vehicle } from '@/types/database.types';
import type { VehicleStatus } from '@/constants/enums';
import type { VehicleFormData } from '../schemas/vehicle.schemas';

// In-memory array to simulate database mutations during a session
let vehicles: Vehicle[] = MOCK_VEHICLES.map(v => ({
  ...v,
  status: v.status as VehicleStatus,
  deletedAt: null,
}));

export const vehicleService = {
  async getAll(): Promise<Vehicle[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...vehicles];
  },

  async getById(id: number): Promise<Vehicle> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) throw new Error('Vehicle not found');
    return { ...vehicle };
  },

  async create(data: VehicleFormData): Promise<Vehicle> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newVehicle: Vehicle = {
      ...data,
      id: Math.max(...vehicles.map(v => v.id)) + 1,
      currentOdometer: 0,
      status: 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };
    vehicles.push(newVehicle);
    return newVehicle;
  },

  async update(id: number, data: Partial<VehicleFormData>): Promise<Vehicle> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const index = vehicles.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vehicle not found');
    
    vehicles[index] = {
      ...vehicles[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return { ...vehicles[index] };
  },

  async updateStatus(id: number, status: VehicleStatus): Promise<Vehicle> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = vehicles.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vehicle not found');
    
    vehicles[index] = {
      ...vehicles[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    return { ...vehicles[index] };
  },

  async delete(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 600));
    vehicles = vehicles.filter(v => v.id !== id);
  }
};
