import { z } from 'zod';

export const fuelSchema = z.object({
  vehicleId: z.coerce.number().min(1, 'Vehicle is required'),
  tripId: z.coerce.number().optional(), // Nullable since fuel can be added between trips
  liters: z.coerce.number().min(1, 'Liters must be at least 1'),
  cost: z.coerce.number().min(0, 'Cost cannot be negative'),
});

export type FuelFormData = z.infer<typeof fuelSchema>;
