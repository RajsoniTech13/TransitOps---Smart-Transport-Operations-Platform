import { z } from 'zod';

export const tripSchema = z.object({
  source: z.string().min(2, 'Source is required'),
  destination: z.string().min(2, 'Destination is required'),
  vehicleId: z.coerce.number().min(1, 'Vehicle is required'),
  driverId: z.coerce.number().min(1, 'Driver is required'),
  cargoWeight: z.coerce.number().min(1, 'Cargo weight must be greater than 0'),
  plannedDistance: z.coerce.number().min(1, 'Distance must be greater than 0'),
  revenue: z.coerce.number().min(0, 'Revenue cannot be negative'),
});

export type TripFormData = z.infer<typeof tripSchema>;

export const tripCompleteSchema = z.object({
  endOdometer: z.coerce.number().min(1, 'End odometer is required'),
  fuelConsumed: z.coerce.number().min(1, 'Fuel consumed is required'),
});

export type TripCompleteData = z.infer<typeof tripCompleteSchema>;
