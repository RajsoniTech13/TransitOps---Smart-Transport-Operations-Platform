'use client';

<<<<<<< HEAD
// ==============================================
// TransitOps — Layout: Sidebar
// ==============================================
// The main navigation sidebar. Filters links based on the user's role.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAVIGATION, SETTINGS_NAV } from '@/constants/navigation';
import type { UserRole } from '@/constants/enums';
import { TransitOpsLogo } from './logo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut } from 'lucide-react';

interface SidebarProps {
  /** The current user's role, used to filter navigation items */
  role: UserRole;
  className?: string;
  onNavigate?: () => void; // Optional callback when a link is clicked (e.g., to close mobile menu)
}

export function Sidebar({ role, className, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  // Filter navigation items based on role
  const mainNavItems = NAVIGATION.filter((item) =>
    item.roles.includes(role),
  );
  
  const showSettings = SETTINGS_NAV.roles.includes(role);

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center px-6">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
          <TransitOpsLogo className="size-7" />
          <span className="font-heading text-lg font-bold tracking-tight">TransitOps</span>
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {mainNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  'group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon
                    className={cn(
                      'size-4 shrink-0',
                      isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/50 group-hover:text-sidebar-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Navigation (Settings & Logout) */}
      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div className="space-y-1">
          {showSettings && (
            <Link
              href={SETTINGS_NAV.href}
              onClick={onNavigate}
              className={cn(
                'group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                pathname.startsWith(SETTINGS_NAV.href)
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
              )}
            >
              <SETTINGS_NAV.icon
                className={cn(
                  'size-4 shrink-0',
                  pathname.startsWith(SETTINGS_NAV.href)
                    ? 'text-sidebar-primary'
                    : 'text-sidebar-foreground/50 group-hover:text-sidebar-foreground',
                )}
              />
              <span>{SETTINGS_NAV.label}</span>
            </Link>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 px-3 text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            onClick={() => {
              // TODO: Integrate auth store logout
              console.log('Logout clicked');
            }}
          >
            <LogOut className="size-4 text-sidebar-foreground/50" />
            Sign out
          </Button>
=======
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';
import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  Receipt,
  FileText,
} from 'lucide-react';

interface SidebarProps {
  role: UserRole;
}

interface NavItem {
  label: string;
  href: string;
  icon: any;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  // Define links
  const allLinks: (NavItem & { allowedRoles: UserRole[] })[] = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      allowedRoles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
    },
    {
      label: 'Vehicles',
      href: '/vehicles',
      icon: Truck,
      allowedRoles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'],
    },
    {
      label: 'Drivers',
      href: '/drivers',
      icon: Users,
      allowedRoles: ['Fleet Manager', 'Safety Officer'], // Financial Analyst & Driver cannot see Drivers
    },
    {
      label: 'Trips',
      href: '/trips',
      icon: Route,
      allowedRoles: ['Fleet Manager', 'Driver'], // Financial Analyst & Safety Officer cannot see Trips
    },
    {
      label: 'Maintenance',
      href: '/maintenance',
      icon: Wrench,
      allowedRoles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst'], // Driver cannot see Maintenance
    },
    {
      label: 'Fuel & Expenses',
      href: '/expenses',
      icon: Receipt,
      allowedRoles: ['Fleet Manager', 'Financial Analyst', 'Safety Officer'], // Driver cannot see Fuel & Expenses
    },
    {
      label: 'Documents',
      href: '/documents',
      icon: FileText,
      allowedRoles: ['Fleet Manager', 'Safety Officer', 'Driver'], // Financial Analyst cannot see Documents
    },
  ];

  // Filter links by role
  const visibleLinks = allLinks.filter((link) => link.allowedRoles.includes(role));

  return (
    <div className="flex h-full flex-col bg-card text-card-foreground">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <Truck className="h-6 w-6 text-primary" />
          <span>TransitOps</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
        {visibleLinks.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors relative',
                isActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2/3 bg-primary rounded-r-full" />
              )}
              <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-muted/50 p-3 text-xs">
          <p className="font-semibold text-foreground/80">Logged in as:</p>
          <p className="mt-0.5 truncate font-mono text-muted-foreground">{role}</p>
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
        </div>
      </div>
    </div>
  );
}
