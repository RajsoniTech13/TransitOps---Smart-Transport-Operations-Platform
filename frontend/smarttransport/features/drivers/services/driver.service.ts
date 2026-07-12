// ==============================================
// TransitOps — Driver Service (Mocked)
// ==============================================

import { MOCK_DRIVERS } from '@/data/seed';
import type { Driver } from '@/types/database.types';
import type { DriverStatus } from '@/constants/enums';
import type { DriverFormData } from '../schemas/driver.schemas';

let drivers: Driver[] = MOCK_DRIVERS.map(d => ({
  ...d,
  deletedAt: null,
  status: d.status as DriverStatus,
}));

export const driverService = {
  async getAll(): Promise<Driver[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...drivers];
  },

  async getById(id: number): Promise<Driver> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const driver = drivers.find(d => d.id === id);
    if (!driver) throw new Error('Driver not found');
    return { ...driver };
  },

  async create(data: DriverFormData): Promise<Driver> {
    await new Promise(resolve => setTimeout(resolve, 600));
    const newDriver: Driver = {
      ...data,
      id: Math.max(...drivers.map(d => d.id)) + 1,
      userId: data.userId || null,
      safetyScore: 100, // Starts at 100
      status: 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };
    drivers.push(newDriver);
    return newDriver;
  },

  async update(id: number, data: Partial<DriverFormData>): Promise<Driver> {
    await new Promise(resolve => setTimeout(resolve, 600));
    const index = drivers.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Driver not found');
    
    drivers[index] = {
      ...drivers[index],
      ...data,
      userId: data.userId !== undefined ? data.userId : drivers[index].userId,
      updatedAt: new Date().toISOString(),
    };
    return { ...drivers[index] };
  },

  async updateStatus(id: number, status: DriverStatus): Promise<Driver> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = drivers.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Driver not found');
    
    drivers[index] = {
      ...drivers[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    return { ...drivers[index] };
  },

  async delete(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    drivers = drivers.filter(d => d.id !== id);
  }
};
