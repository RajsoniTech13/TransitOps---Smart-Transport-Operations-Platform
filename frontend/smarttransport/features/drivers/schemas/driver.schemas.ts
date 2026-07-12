import { z } from 'zod';
import { phoneField } from '@/schemas/common.schemas';

export const driverSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  licenseNumber: z.string().min(5, 'License number is required'),
  licenseCategory: z.string().min(1, 'License category is required'),
  licenseExpiryDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  contactNumber: phoneField,
  userId: z.coerce.number().optional(),
});

export type DriverFormData = z.infer<typeof driverSchema>;
