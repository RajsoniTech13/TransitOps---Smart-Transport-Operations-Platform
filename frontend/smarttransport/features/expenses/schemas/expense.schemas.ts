import { z } from 'zod';

export const expenseSchema = z.object({
  vehicleId: z.coerce.number().min(1, 'Vehicle is required'),
  category: z.string().min(1, 'Category is required'),
  amount: z.coerce.number().min(1, 'Amount must be greater than 0'),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  description: z.string().min(5, 'Description must be at least 5 characters'),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
