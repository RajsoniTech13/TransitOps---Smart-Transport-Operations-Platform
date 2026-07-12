import { z } from 'zod';

export const vehicleSchema = z.object({
  vehicleName: z.string().min(2, 'Vehicle name must be at least 2 characters'),
  registrationNumber: z.string().min(3, 'Registration number is required'),
  model: z.string().min(2, 'Model is required'),
  type: z.string().min(1, 'Type is required'),
  maxLoadCapacity: z.coerce.number().min(100, 'Must be at least 100 kg'),
  acquisitionCost: z.coerce.number().min(0, 'Cost must be positive'),
  region: z.string().min(1, 'Region is required'),
});

export type VehicleFormData = z.infer<typeof vehicleSchema>;
