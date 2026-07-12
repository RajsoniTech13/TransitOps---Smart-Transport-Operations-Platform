'use client';

// ==============================================
// TransitOps — Layout: Logo
// ==============================================
// Shared brand logo component.

import { cn } from '@/lib/utils';
import { Route } from 'lucide-react';

interface LogoProps {
  className?: string;
}

export function TransitOpsLogo({ className }: LogoProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground',
        className,
      )}
    >
      {/* Fallback to Lucide Route icon for now to represent Transit/Transport */}
      <Route className="size-[60%]" strokeWidth={2.5} />
    </div>
  );
}
