'use client';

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
import { Badge } from '@/components/ui/badge';
import { Truck } from 'lucide-react';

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
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
          <Truck className="size-6 text-primary" />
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
                  'group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors relative',
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2/3 bg-primary rounded-r-full" />
                )}
                <div className="flex items-center gap-3">
                  <item.icon
                    className={cn(
                      'size-4 shrink-0',
                      isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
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
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <SETTINGS_NAV.icon
                className={cn(
                  'size-4 shrink-0',
                  pathname.startsWith(SETTINGS_NAV.href)
                    ? 'text-primary'
                    : 'text-muted-foreground group-hover:text-foreground',
                )}
              />
              <span>{SETTINGS_NAV.label}</span>
            </Link>
          )}
        </div>
        <div className="mt-3 rounded-lg bg-muted/50 p-3 text-xs">
          <p className="font-semibold text-foreground/80">Logged in as:</p>
          <p className="mt-0.5 truncate font-mono text-muted-foreground">{role}</p>
        </div>
      </div>
    </div>
  );
}
