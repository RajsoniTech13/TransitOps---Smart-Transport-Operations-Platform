'use client';

// ==============================================
// TransitOps — Shared Component: PageHeader
// ==============================================
// Consistent page header used at the top of every feature page.

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { VARIANTS, TRANSITIONS } from '@/design-system/animations';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Count badge shown next to the title */
  count?: number;
  /** Action buttons rendered on the right */
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  count,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <motion.div
      variants={VARIANTS.slideUp}
      initial="initial"
      animate="animate"
      transition={TRANSITIONS.fast}
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {count !== undefined && (
            <Badge variant="secondary" className="tabular-nums">
              {count}
            </Badge>
          )}
        </div>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </motion.div>
  );
}
