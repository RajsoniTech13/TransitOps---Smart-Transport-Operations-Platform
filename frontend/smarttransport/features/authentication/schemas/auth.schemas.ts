// ==============================================
// TransitOps — Auth Validation Schemas
// ==============================================

import { z } from 'zod';
import { emailField } from '@/schemas/common.schemas';

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
