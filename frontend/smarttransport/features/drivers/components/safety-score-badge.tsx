import { cn } from '@/lib/utils';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

interface SafetyScoreBadgeProps {
  score: number;
  className?: string;
}

export function SafetyScoreBadge({ score, className }: SafetyScoreBadgeProps) {
  let colorClass = '';
  let Icon = Shield;
  
  if (score >= 90) {
    colorClass = 'bg-success/15 text-success-foreground border-success/30';
    Icon = ShieldCheck;
  } else if (score >= 70) {
    colorClass = 'bg-info/15 text-info-foreground border-info/30';
    Icon = Shield;
  } else if (score >= 50) {
    colorClass = 'bg-warning/15 text-warning-foreground border-warning/30';
    Icon = ShieldAlert;
  } else {
    colorClass = 'bg-destructive/15 text-destructive-foreground border-destructive/30';
    Icon = ShieldAlert;
  }

  return (
    <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors', colorClass, className)}>
      <Icon className="size-3.5" />
      <span>{score}/100</span>
    </div>
  );
}
