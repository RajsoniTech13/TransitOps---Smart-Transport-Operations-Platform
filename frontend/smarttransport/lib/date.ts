// ==============================================
// TransitOps — Utility: Date Helpers
// ==============================================
// Thin wrappers around date-fns for consistent date formatting.

import {
  format,
  formatDistanceToNow,
  isAfter,
  isBefore,
  addDays,
  differenceInDays,
  parseISO,
  isValid,
} from 'date-fns';
import { EXPIRY_WARNING_DAYS } from '@/constants/app';

/**
 * Format a date string for display.
 * Example: "2025-03-15" → "15 Mar 2025"
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy');
  } catch {
    return '—';
  }
}

/**
 * Format a date with time.
 * Example: "2025-03-15T10:30:00Z" → "15 Mar 2025, 10:30 AM"
 */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy, hh:mm a');
  } catch {
    return '—';
  }
}

/**
 * Format as relative time.
 * Example: "2 hours ago", "in 3 days"
 */
export function formatRelative(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '—';
  }
}

/**
 * Format a date string to ISO date (YYYY-MM-DD) for form values.
 */
export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Check if a date is expiring soon (within EXPIRY_WARNING_DAYS).
 */
export function isExpiringSoon(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return false;
    const warningDate = addDays(new Date(), EXPIRY_WARNING_DAYS);
    return isBefore(date, warningDate) && isAfter(date, new Date());
  } catch {
    return false;
  }
}

/**
 * Check if a date has already expired.
 */
export function isExpired(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return false;
    return isBefore(date, new Date());
  } catch {
    return false;
  }
}

/**
 * Get days until a date. Negative if past.
 */
export function daysUntil(dateStr?: string | null): number {
  if (!dateStr) return 0;
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return 0;
    return differenceInDays(date, new Date());
  } catch {
    return 0;
  }
}

/**
 * Get a human-readable expiry status label.
 */
export function getExpiryLabel(dateStr?: string | null): string {
  if (!dateStr) return 'Unknown';
  if (isExpired(dateStr)) return 'Expired';
  const days = daysUntil(dateStr);
  if (days <= EXPIRY_WARNING_DAYS) return `Expires in ${days} days`;
  return 'Valid';
}
