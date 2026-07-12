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
<<<<<<< HEAD
export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, 'dd MMM yyyy');
=======
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy');
  } catch {
    return '—';
  }
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}

/**
 * Format a date with time.
 * Example: "2025-03-15T10:30:00Z" → "15 Mar 2025, 10:30 AM"
 */
<<<<<<< HEAD
export function formatDateTime(dateStr: string): string {
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, 'dd MMM yyyy, hh:mm a');
=======
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy, hh:mm a');
  } catch {
    return '—';
  }
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}

/**
 * Format as relative time.
 * Example: "2 hours ago", "in 3 days"
 */
<<<<<<< HEAD
export function formatRelative(dateStr: string): string {
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return formatDistanceToNow(date, { addSuffix: true });
=======
export function formatRelative(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return '—';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '—';
  }
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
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
<<<<<<< HEAD
export function isExpiringSoon(dateStr: string): boolean {
  const date = parseISO(dateStr);
  if (!isValid(date)) return false;
  const warningDate = addDays(new Date(), EXPIRY_WARNING_DAYS);
  return isBefore(date, warningDate) && isAfter(date, new Date());
=======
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
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}

/**
 * Check if a date has already expired.
 */
<<<<<<< HEAD
export function isExpired(dateStr: string): boolean {
  const date = parseISO(dateStr);
  if (!isValid(date)) return false;
  return isBefore(date, new Date());
=======
export function isExpired(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return false;
    return isBefore(date, new Date());
  } catch {
    return false;
  }
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}

/**
 * Get days until a date. Negative if past.
 */
<<<<<<< HEAD
export function daysUntil(dateStr: string): number {
  const date = parseISO(dateStr);
  if (!isValid(date)) return 0;
  return differenceInDays(date, new Date());
=======
export function daysUntil(dateStr?: string | null): number {
  if (!dateStr) return 0;
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return 0;
    return differenceInDays(date, new Date());
  } catch {
    return 0;
  }
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}

/**
 * Get a human-readable expiry status label.
 */
<<<<<<< HEAD
export function getExpiryLabel(dateStr: string): string {
=======
export function getExpiryLabel(dateStr?: string | null): string {
  if (!dateStr) return 'Unknown';
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  if (isExpired(dateStr)) return 'Expired';
  const days = daysUntil(dateStr);
  if (days <= EXPIRY_WARNING_DAYS) return `Expires in ${days} days`;
  return 'Valid';
}
