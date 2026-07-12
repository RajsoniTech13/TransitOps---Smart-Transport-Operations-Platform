// ==============================================
// TransitOps — Utility: Core helpers
// ==============================================
// cn() is the standard shadcn/ui utility.
// All other formatters and helpers are TransitOps-specific.

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { CURRENCY_LOCALE, CURRENCY_CODE, MOCK_DELAY_MIN, MOCK_DELAY_MAX } from '@/constants/app';

/**
 * Merge Tailwind CSS classes with clsx + tailwind-merge.
 * This is the standard shadcn/ui utility.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as INR currency string.
 * Example: 150000 → "₹1,50,000"
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format a number with locale-appropriate grouping.
 * Example: 150000 → "1,50,000"
 */
export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a distance value with "km" suffix.
 */
export function formatDistance(km: number): string {
  return `${formatNumber(km, 1)} km`;
}

/**
 * Format a weight value with "kg" suffix.
 */
export function formatWeight(kg: number): string {
  return `${formatNumber(kg, 0)} kg`;
}

/**
 * Format liters with unit suffix.
 */
export function formatLiters(liters: number): string {
  return `${formatNumber(liters, 1)} L`;
}

/**
 * Generate a random integer between min and max (inclusive).
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Simulate async API delay for mock services.
 */
export function delay(ms?: number): Promise<void> {
  const duration = ms ?? randomInt(MOCK_DELAY_MIN, MOCK_DELAY_MAX);
  return new Promise((resolve) => setTimeout(resolve, duration));
}

/**
 * Generate initials from a full name.
 * Example: "Rajesh Kumar" → "RK"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
}

/**
 * Generate a unique ID (for mock data).
 */
let _idCounter = 1000;
export function generateId(): number {
  return ++_idCounter;
}
