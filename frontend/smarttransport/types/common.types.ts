// ==============================================
// TransitOps — Common Shared Types
// ==============================================
// Reusable types used across multiple features.

export type SortDirection = 'asc' | 'desc';

export interface PaginationState {
  pageIndex: number;
  pageSize: number;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

/** Standard API response wrapper */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

/** Paginated API response */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Standardized API error */
export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}
