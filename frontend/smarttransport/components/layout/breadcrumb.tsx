'use client';

// ==============================================
// TransitOps — Layout: Breadcrumb
// ==============================================
// Auto-generates breadcrumbs based on the current pathname.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb as BreadcrumbWrapper,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { NAVIGATION, SETTINGS_NAV } from '@/constants/navigation';

export function Breadcrumbs() {
  const pathname = usePathname();

  // Root path handling
  if (pathname === '/') {
    return (
      <BreadcrumbWrapper className="hidden md:flex">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </BreadcrumbWrapper>
    );
  }

  // Split path into segments
  const segments = pathname.split('/').filter(Boolean);

  // Reconstruct path to find matching nav items
  let currentPath = '';
  const breadcrumbs = segments.map((segment, index) => {
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;

    // Try to find a matching label from our navigation constants
    // (This works well for top-level pages like /vehicles, /drivers)
    let label =
      segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');

    const navMatch = [...NAVIGATION, SETTINGS_NAV].find(
      (item) => item.href === currentPath,
    );
    if (navMatch) {
      label = navMatch.label;
    }

    // Special case for 'new' or IDs
    if (segment === 'new') {
      label = 'Create New';
    }

    return {
      href: currentPath,
      label,
      isLast,
    };
  });

  return (
    <BreadcrumbWrapper className="hidden md:flex">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Dashboard</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        {breadcrumbs.map((crumb) => (
          <div key={crumb.href} className="flex items-center gap-2 sm:gap-2.5">
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {crumb.isLast ? (
                <BreadcrumbPage className="max-w-[150px] truncate md:max-w-none">
                  {crumb.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={crumb.href} className="max-w-[150px] truncate md:max-w-none">
                    {crumb.label}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </div>
        ))}
      </BreadcrumbList>
    </BreadcrumbWrapper>
  );
}
