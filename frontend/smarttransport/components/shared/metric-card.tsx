'use client';

// ==============================================
// TransitOps — Shared Component: MetricCard
// ==============================================
// KPI card for dashboard and analytics pages.
// Shows a label, formatted value, optional trend, and icon.

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { VARIANTS, TRANSITIONS } from '@/design-system/animations';

interface MetricCardProps {
  label: string;
  value: string | React.ReactNode;
  icon: LucideIcon;
  /** Percentage change — positive = up, negative = down, undefined = no trend */
  trend?: number;
  /** Optional description below the value */
  description?: string;
  className?: string;
}

function getTrendIcon(trend: number) {
  if (trend > 0) return TrendingUp;
  if (trend < 0) return TrendingDown;
  return Minus;
}

function getTrendColor(trend: number): string {
  if (trend > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (trend < 0) return 'text-rose-600 dark:text-rose-400';
  return 'text-muted-foreground';
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  description,
  className,
}: MetricCardProps) {
  const TrendIcon = trend !== undefined ? getTrendIcon(trend) : null;

  return (
    <motion.div
      variants={VARIANTS.staggerItem}
      initial="initial"
      animate="animate"
      whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
      transition={TRANSITIONS.default}
    >
      <Card className={cn('relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-primary/50', className)}>
        <CardContent className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold tracking-tight">{value}</p>
            {trend !== undefined && TrendIcon && (
              <div className={cn('flex items-center gap-1 text-xs font-medium', getTrendColor(trend))}>
                <TrendIcon className="size-3.5" />
                <span>{Math.abs(trend)}%</span>
                {description && (
                  <span className="text-muted-foreground">{description}</span>
                )}
              </div>
            )}
            {trend === undefined && description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Icon className="size-5 text-primary" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
