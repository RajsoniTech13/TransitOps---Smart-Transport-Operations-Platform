// ==============================================
// TransitOps — Application Constants
// ==============================================

export const APP_NAME = 'TransitOps';
export const APP_DESCRIPTION = 'Smart Transport Operations Platform';
export const APP_VERSION = '1.0.0';

/** Currency symbol used throughout the UI */
export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';
export const CURRENCY_LOCALE = 'en-IN';

/** Number of days before license/document expiry to show warnings */
export const EXPIRY_WARNING_DAYS = 30;

/** Default pagination size for tables */
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

/** Simulated API delay range (ms) for mock services */
export const MOCK_DELAY_MIN = 200;
export const MOCK_DELAY_MAX = 500;

/** Sidebar width tokens */
export const SIDEBAR_WIDTH = 256;
export const SIDEBAR_COLLAPSED_WIDTH = 64;

/** Safety score thresholds */
export const SAFETY_SCORE_THRESHOLDS = {
  excellent: 90,
  good: 75,
  fair: 60,
  poor: 0,
} as const;
