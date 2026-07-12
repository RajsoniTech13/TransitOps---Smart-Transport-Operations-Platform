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

export const NAVIGATION: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
    roles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
  },
  {
    label: 'Vehicles',
    href: '/vehicles',
    icon: Truck,
<<<<<<< HEAD
    roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst', 'Driver'],
=======
    roles: ['Fleet Manager'],
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  },
  {
    label: 'Drivers',
    href: '/drivers',
    icon: Users,
    roles: ['Fleet Manager', 'Safety Officer'],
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
<<<<<<< HEAD
    roles: ['Fleet Manager', 'Safety Officer'],
=======
    roles: ['Fleet Manager'],
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  },
  {
    label: 'Fuel',
    href: '/fuel',
    icon: Fuel,
<<<<<<< HEAD
    roles: ['Fleet Manager', 'Financial Analyst', 'Safety Officer'],
=======
    roles: ['Fleet Manager', 'Financial Analyst'],
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  },
  {
    label: 'Expenses',
    href: '/expenses',
    icon: Receipt,
    roles: ['Fleet Manager', 'Financial Analyst'],
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst'],
  },
  {
    label: 'Documents',
    href: '/documents',
    icon: FileText,
    roles: ['Fleet Manager', 'Safety Officer', 'Driver'],
  },
];

export const SETTINGS_NAV: NavItem = {
  label: 'Settings',
  href: '/settings',
  icon: Settings,
  roles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
};
