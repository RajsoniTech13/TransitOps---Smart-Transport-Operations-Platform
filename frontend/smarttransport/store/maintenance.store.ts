import { create } from 'zustand';
import { maintenanceService, type MaintenanceWithVehicle } from '@/features/maintenance/services/maintenance.service';
import type { MaintenanceFormData } from '@/features/maintenance/schemas/maintenance.schemas';

interface MaintenanceState {
  records: MaintenanceWithVehicle[];
  isLoading: boolean;
  error: string | null;

  fetchRecords: () => Promise<void>;
  createRecord: (data: MaintenanceFormData) => Promise<MaintenanceWithVehicle>;
  completeRecord: (id: number) => Promise<MaintenanceWithVehicle>;
}

export const useMaintenanceStore = create<MaintenanceState>()((set) => ({
  records: [],
  isLoading: false,
  error: null,

  fetchRecords: async () => {
    set({ isLoading: true, error: null });
    try {
      const records = await maintenanceService.getAll();
      set({ records, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createRecord: async (data) => {
    const newRecord = await maintenanceService.create(data);
    set((state) => ({ records: [newRecord, ...state.records] }));
    return newRecord;
  },

  completeRecord: async (id) => {
    const updatedRecord = await maintenanceService.complete(id);
    set((state) => ({
      records: state.records.map((r) => (r.id === id ? updatedRecord : r)),
    }));
    return updatedRecord;
  },
}));
