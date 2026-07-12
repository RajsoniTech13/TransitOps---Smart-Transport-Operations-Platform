import { create } from 'zustand';
import { fuelService, type FuelLogWithRelations } from '@/features/fuel/services/fuel.service';
import type { FuelFormData } from '@/features/fuel/schemas/fuel.schemas';

interface FuelState {
  logs: FuelLogWithRelations[];
  isLoading: boolean;
  error: string | null;

  fetchLogs: () => Promise<void>;
  createLog: (data: FuelFormData) => Promise<FuelLogWithRelations>;
}

export const useFuelStore = create<FuelState>()((set) => ({
  logs: [],
  isLoading: false,
  error: null,

  fetchLogs: async () => {
    set({ isLoading: true, error: null });
    try {
      const logs = await fuelService.getAll();
      set({ logs, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createLog: async (data) => {
    const newLog = await fuelService.create(data);
    set((state) => ({ logs: [newLog, ...state.logs] }));
    return newLog;
  },
}));
