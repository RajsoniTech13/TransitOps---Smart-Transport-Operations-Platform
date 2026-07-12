import { z } from 'zod';

export const documentSchema = z.object({
  entityType: z.enum(['Vehicle', 'Driver'], { required_error: 'Entity type is required' }),
  entityId: z.coerce.number().min(1, 'Entity is required'),
  documentType: z.string().min(2, 'Document type is required'),
  title: z.string().min(2, 'Title is required'),
  fileUrl: z.string().url('A valid file URL is required (simulated upload)'),
  expiryDate: z.string().optional().refine((val) => !val || !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
});

export type DocumentFormData = z.infer<typeof documentSchema>;
