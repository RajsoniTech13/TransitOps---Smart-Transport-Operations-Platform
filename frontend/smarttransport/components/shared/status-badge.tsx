'use client';

<<<<<<< HEAD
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
=======
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'Available' | 'On Trip' | 'In Shop' | 'Retired' | 'Active' | 'Pending' | 'Completed' | 'Cancelled' | 'Suspended' | 'Scheduled' | 'In Progress' | 'Off Duty' | 'Draft' | 'Dispatched';
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getColors = () => {
    switch (status) {
      case 'Available':
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'On Trip':
      case 'Active':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'In Shop':
      case 'Pending':
      case 'Scheduled':
      case 'In Progress':
      case 'Dispatched':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'Retired':
      case 'Cancelled':
      case 'Suspended':
      case 'Off Duty':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      case 'Draft':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Badge variant="outline" className={cn('font-medium shadow-none py-0.5 px-2.5 rounded-full capitalize', getColors(), className)}>
      {status}
    </Badge>
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  );
}
