import { create } from 'zustand';
import { tripService, type TripWithRelations } from '@/features/trips/services/trip.service';
import type { TripFormData, TripCompleteData } from '@/features/trips/schemas/trip.schemas';

interface TripState {
  trips: TripWithRelations[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchTrips: () => Promise<void>;
  dispatchTrip: (data: TripFormData) => Promise<TripWithRelations>;
  completeTrip: (id: number, data: TripCompleteData) => Promise<TripWithRelations>;
  cancelTrip: (id: number) => Promise<void>;
}

export const useTripStore = create<TripState>()((set) => ({
  trips: [],
  isLoading: false,
  error: null,

  fetchTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const trips = await tripService.getAll();
      set({ trips, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  dispatchTrip: async (data) => {
    const newTrip = await tripService.dispatchTrip(data);
    set((state) => ({ trips: [newTrip, ...state.trips] }));
    return newTrip;
  },

  completeTrip: async (id, data) => {
    const updatedTrip = await tripService.completeTrip(id, data);
    set((state) => ({
      trips: state.trips.map((t) => (t.id === id ? updatedTrip : t)),
    }));
    return updatedTrip;
  },

  cancelTrip: async (id) => {
    const updatedTrip = await tripService.cancelTrip(id);
    set((state) => ({
      trips: state.trips.map((t) => (t.id === id ? updatedTrip : t)),
    }));
  },
}));
