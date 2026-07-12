import { create } from 'zustand';
import { driverService } from '@/features/drivers/services/driver.service';
import type { Driver } from '@/types/database.types';
import type { DriverStatus } from '@/constants/enums';
import type { DriverFormData } from '@/features/drivers/schemas/driver.schemas';

interface DriverState {
  drivers: Driver[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchDrivers: () => Promise<void>;
  createDriver: (data: DriverFormData) => Promise<Driver>;
  updateDriver: (id: number, data: Partial<DriverFormData>) => Promise<Driver>;
  deleteDriver: (id: number) => Promise<void>;
  updateDriverStatus: (id: number, status: DriverStatus) => Promise<void>;
}

export const useDriverStore = create<DriverState>()((set) => ({
  drivers: [],
  isLoading: false,
  error: null,

  fetchDrivers: async () => {
    set({ isLoading: true, error: null });
    try {
      const drivers = await driverService.getAll();
      set({ drivers, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createDriver: async (data) => {
    const newDriver = await driverService.create(data);
    set((state) => ({ drivers: [...state.drivers, newDriver] }));
    return newDriver;
  },

  updateDriver: async (id, data) => {
    const updatedDriver = await driverService.update(id, data);
    set((state) => ({
      drivers: state.drivers.map((d) => (d.id === id ? updatedDriver : d)),
    }));
    return updatedDriver;
  },

  deleteDriver: async (id) => {
    await driverService.delete(id);
    set((state) => ({
      drivers: state.drivers.filter((d) => d.id !== id),
    }));
  },

  updateDriverStatus: async (id, status) => {
    const updatedDriver = await driverService.updateStatus(id, status);
    set((state) => ({
      drivers: state.drivers.map((d) => (d.id === id ? updatedDriver : d)),
    }));
  },
}));
