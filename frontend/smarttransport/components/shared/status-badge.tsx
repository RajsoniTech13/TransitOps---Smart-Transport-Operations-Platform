'use client';

// ==============================================
// TransitOps — Shared Component: StatusBadge
// ==============================================
// A universal status badge that maps any status string to
// the correct color from the design system.

import { cn } from '@/lib/utils';
import { STATUS_COLORS, type StatusColorKey } from '@/design-system/colors';

interface StatusBadgeProps {
  status: string;
  /** Show a colored dot before the text */
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const colors = STATUS_COLORS[status as StatusColorKey] ?? STATUS_COLORS.Draft;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
        colors.bg,
        colors.text,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn('size-1.5 rounded-full', colors.dot)}
          aria-hidden="true"
        />
      )}
      {status}
    </span>
  );
}
