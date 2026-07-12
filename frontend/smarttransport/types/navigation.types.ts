// ==============================================
// TransitOps — Navigation Types
// ==============================================

import type { LucideIcon } from 'lucide-react';
import type { UserRole } from '@/constants/enums';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Roles that can see this nav item */
  roles: UserRole[];
  /** Optional badge count (e.g., alerts) */
  badge?: number;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}
