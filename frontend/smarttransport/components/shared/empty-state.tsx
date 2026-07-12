'use client';

// ==============================================
// TransitOps — Shared Component: EmptyState
// ==============================================
// Displayed when a table, list, or section has no data.
// Supports icon, title, description, and optional CTA.

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Inbox, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { VARIANTS, TRANSITIONS } from '@/design-system/animations';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  className?: string;
  /** Compact version for use inside table bodies */
  compact?: boolean;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <motion.div
      variants={VARIANTS.fadeIn}
      initial="initial"
      animate="animate"
      transition={TRANSITIONS.slow}
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'py-12' : 'py-24',
        className,
      )}
    >
      <div className="rounded-xl bg-muted p-4">
        <Icon
          className="size-8 text-muted-foreground/60"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>
      <h3
        className={cn(
          'mt-4 font-medium tracking-tight',
          compact ? 'text-sm' : 'text-base',
        )}
      >
        {title}
      </h3>
      {description && (
        <p
          className={cn(
            'mt-1.5 max-w-sm text-muted-foreground',
            compact ? 'text-xs' : 'text-sm',
          )}
        >
          {description}
        </p>
      )}
      {action && (
        <Button
          className="mt-6"
          size="sm"
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}
