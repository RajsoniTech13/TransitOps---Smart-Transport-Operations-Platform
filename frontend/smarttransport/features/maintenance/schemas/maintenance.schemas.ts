import { z } from 'zod';

export const maintenanceSchema = z.object({
  vehicleId: z.coerce.number().min(1, 'Vehicle is required'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  cost: z.coerce.number().min(0, 'Cost cannot be negative'),
});

export type MaintenanceFormData = z.infer<typeof maintenanceSchema>;
