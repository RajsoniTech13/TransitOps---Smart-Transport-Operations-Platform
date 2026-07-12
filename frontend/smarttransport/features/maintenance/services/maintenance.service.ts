// ==============================================
// TransitOps — Maintenance Service (Mocked)
// ==============================================

import { MOCK_MAINTENANCE } from '@/data/seed';
import type { Maintenance, Vehicle } from '@/types/database.types';
import type { MaintenanceFormData } from '../schemas/maintenance.schemas';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';

let maintenanceRecords = [...MOCK_MAINTENANCE];

export type MaintenanceWithVehicle = Maintenance & {
  vehicle?: Vehicle;
};

const hydrateMaintenance = async (m: Maintenance): Promise<MaintenanceWithVehicle> => {
  try {
    const vehicle = await vehicleService.getById(m.vehicleId);
    return { ...m, vehicle };
  } catch (e) {
    return m;
  }
};

export const maintenanceService = {
  async getAll(): Promise<MaintenanceWithVehicle[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return Promise.all(maintenanceRecords.map(hydrateMaintenance));
  },

  async getByVehicleId(vehicleId: number): Promise<MaintenanceWithVehicle[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const records = maintenanceRecords.filter(m => m.vehicleId === vehicleId);
    return Promise.all(records.map(hydrateMaintenance));
  },

  async getById(id: number): Promise<MaintenanceWithVehicle> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const record = maintenanceRecords.find(m => m.id === id);
    if (!record) throw new Error('Maintenance record not found');
    return hydrateMaintenance(record);
  },

  async create(data: MaintenanceFormData): Promise<MaintenanceWithVehicle> {
    await new Promise(resolve => setTimeout(resolve, 700));
    
    const vehicle = await vehicleService.getById(data.vehicleId);
    if (vehicle.status === 'On Trip') {
      throw new Error('Cannot schedule maintenance for a vehicle currently on a trip');
    }

    const newRecord: Maintenance = {
      ...data,
      id: Math.max(...maintenanceRecords.map(m => m.id)) + 1,
      status: 'Scheduled',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    maintenanceRecords.push(newRecord);
    
    // Set vehicle to 'In Shop'
    await vehicleService.updateStatus(newRecord.vehicleId, 'In Shop');

    return hydrateMaintenance(newRecord);
  },

  async complete(id: number): Promise<MaintenanceWithVehicle> {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const index = maintenanceRecords.findIndex(m => m.id === id);
    if (index === -1) throw new Error('Maintenance record not found');
    
    maintenanceRecords[index] = {
      ...maintenanceRecords[index],
      status: 'Completed',
      updatedAt: new Date().toISOString(),
    };
    
    // Set vehicle back to 'Available' (assuming no other active maintenance, but for demo we just set it)
    await vehicleService.updateStatus(maintenanceRecords[index].vehicleId, 'Available');
    
    return hydrateMaintenance(maintenanceRecords[index]);
  }
};
