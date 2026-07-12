import { create } from 'zustand';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import type { Vehicle } from '@/types/database.types';
import type { VehicleStatus } from '@/constants/enums';
import type { VehicleFormData } from '@/features/vehicles/schemas/vehicle.schemas';

interface VehicleState {
  vehicles: Vehicle[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchVehicles: () => Promise<void>;
  createVehicle: (data: VehicleFormData) => Promise<Vehicle>;
  updateVehicle: (id: number, data: Partial<VehicleFormData>) => Promise<Vehicle>;
  deleteVehicle: (id: number) => Promise<void>;
  updateVehicleStatus: (id: number, status: VehicleStatus) => Promise<void>;
}

export const useVehicleStore = create<VehicleState>()((set, get) => ({
  vehicles: [],
  isLoading: false,
  error: null,

  fetchVehicles: async () => {
    set({ isLoading: true, error: null });
    try {
      const vehicles = await vehicleService.getAll();
      set({ vehicles, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createVehicle: async (data) => {
    const newVehicle = await vehicleService.create(data);
    set((state) => ({ vehicles: [...state.vehicles, newVehicle] }));
    return newVehicle;
  },

  updateVehicle: async (id, data) => {
    const updatedVehicle = await vehicleService.update(id, data);
    set((state) => ({
      vehicles: state.vehicles.map((v) => (v.id === id ? updatedVehicle : v)),
    }));
    return updatedVehicle;
  },

  deleteVehicle: async (id) => {
    await vehicleService.delete(id);
    set((state) => ({
      vehicles: state.vehicles.filter((v) => v.id !== id),
    }));
  },

  updateVehicleStatus: async (id, status) => {
    const updatedVehicle = await vehicleService.updateStatus(id, status);
    set((state) => ({
      vehicles: state.vehicles.map((v) => (v.id === id ? updatedVehicle : v)),
    }));
  },
}));
