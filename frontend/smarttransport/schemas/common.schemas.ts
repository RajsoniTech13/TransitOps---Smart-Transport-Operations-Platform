// ==============================================
// TransitOps — Global Validation Schemas
// ==============================================
// Reusable Zod v4 field validators used across multiple feature schemas.

import { z } from 'zod';

/** Non-empty string with trimming */
export const requiredString = (fieldName: string) =>
  z
    .string()
    .trim()
    .min(1, `${fieldName} is required`);

/** Email field */
export const emailField = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address');

/** Phone number (Indian format) */
export const phoneField = z
  .string()
  .trim()
  .min(1, 'Contact number is required')
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

/** Positive number */
export const positiveNumber = (fieldName: string) =>
  z
    .number({ error: `${fieldName} must be a number` })
    .positive(`${fieldName} must be greater than 0`);

/** Non-negative number (allows 0) */
export const nonNegativeNumber = (fieldName: string) =>
  z
    .number({ error: `${fieldName} must be a number` })
    .min(0, `${fieldName} cannot be negative`);

/** Date string in YYYY-MM-DD format */
export const dateField = (fieldName: string) =>
  z
    .string()
    .min(1, `${fieldName} is required`)
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${fieldName} must be a valid date`);

/** Coerce string input to number (for form inputs that return strings) */
export const coercedPositiveNumber = (fieldName: string) =>
  z.coerce
    .number({ error: `${fieldName} must be a number` })
    .positive(`${fieldName} must be greater than 0`);

export const coercedNonNegativeNumber = (fieldName: string) =>
  z.coerce
    .number({ error: `${fieldName} must be a number` })
    .min(0, `${fieldName} cannot be negative`);
