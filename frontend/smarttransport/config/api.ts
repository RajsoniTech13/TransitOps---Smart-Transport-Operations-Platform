// ==============================================
// TransitOps — Config: API
// ==============================================
// Central API configuration. Swap the base URL when connecting to a real backend.

export const apiConfig = {
  /** Base URL for REST API. Will be replaced with actual backend URL. */
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api',

  /** Request timeout in milliseconds */
  timeout: 15_000,

  /** Whether to use mock data (true) or real API (false) */
  useMockData: true,
} as const;
