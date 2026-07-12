// ==============================================
// TransitOps — Navigation Configuration
// ==============================================

import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  Fuel,
  Receipt,
  BarChart3,
  FileText,
  Settings,
} from 'lucide-react';
import type { NavItem } from '@/types/navigation.types';
import type { UserRole } from '@/types';

// Enforce strict roles mapped exactly to Odoo problem statement
export const NAVIGATION: (NavItem & { roles: UserRole[] })[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
  },
  {
    label: 'Vehicles',
    href: '/vehicles',
    icon: Truck,
    roles: ['Fleet Manager', 'Driver', 'Financial Analyst'],
  },
  {
    label: 'Drivers',
    href: '/drivers',
    icon: Users,
    roles: ['Fleet Manager', 'Driver', 'Safety Officer'],
  },
  {
    label: 'Trips',
    href: '/trips',
    icon: Route,
    roles: ['Fleet Manager', 'Driver'],
  },
  {
    label: 'Maintenance',
    href: '/maintenance',
    icon: Wrench,
    roles: ['Fleet Manager', 'Financial Analyst'],
  },
  {
    label: 'Fuel',
    href: '/fuel',
    icon: Fuel,
    roles: ['Fleet Manager', 'Financial Analyst'],
  },
  {
    label: 'Fuel & Expenses',
    href: '/expenses',
    icon: Receipt,
    roles: ['Fleet Manager', 'Financial Analyst'],
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    roles: ['Fleet Manager', 'Financial Analyst'],
  },
  {
    label: 'Documents',
    href: '/documents',
    icon: FileText,
    roles: ['Fleet Manager', 'Safety Officer'],
  },
];

export const SETTINGS_NAV: NavItem & { roles: UserRole[] } = {
  label: 'Settings',
  href: '/settings',
  icon: Settings,
  roles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
};
