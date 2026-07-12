'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { Driver } from '@/types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, ShieldAlert } from 'lucide-react';
import { parseISO, isBefore } from 'date-fns';
import { formatDate } from '@/lib/date';
import { cn } from '@/lib/utils';

export const getColumns = (
  onEdit: (driver: Driver) => void,
  onDelete: (driver: Driver) => void,
  userRole: string
): ColumnDef<Driver>[] => {
  const isDriverRole = userRole === 'Driver';

  return [
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Driver Name',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {row.original.name}
        </span>
      ),
    },
    {
      id: 'licenseNumber',
      accessorKey: 'licenseNumber',
      header: 'License Number',
      cell: ({ row }) => (
        <span className="font-mono text-sm text-muted-foreground">
          {row.original.licenseNumber}
        </span>
      ),
    },
    {
      id: 'licenseExpiryDate',
      accessorKey: 'licenseExpiryDate',
      header: 'License Expiry',
      cell: ({ row }) => {
        const dateStr = row.original.licenseExpiryDate;
        const isExpired = dateStr ? isBefore(parseISO(dateStr), new Date()) : false;
        
        return (
          <span 
            className={cn(
              "text-sm font-medium",
              isExpired ? "text-rose-600 dark:text-rose-400 font-semibold" : "text-muted-foreground"
            )}
          >
            {formatDate(dateStr)}
            {isExpired && ' (Expired)'}
          </span>
        );
      },
    },
    {
      id: 'phone',
      accessorKey: 'phone',
      header: 'Contact Info',
      cell: ({ row }) => (
        <div className="flex flex-col text-sm">
          <span className="text-foreground">{row.original.phone}</span>
          <span className="text-xs text-muted-foreground">{row.original.email}</span>
        </div>
      ),
    },
    {
      id: 'safetyScore',
      accessorKey: 'safetyScore',
      header: 'Safety Score',
      cell: ({ row }) => {
        const score = row.original.safetyScore;
        const getScoreBadge = () => {
          if (score >= 90) return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
          if (score >= 75) return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
          return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
        };

        return (
          <div className="flex items-center gap-1.5">
            <span className={cn("text-xs font-semibold py-0.5 px-2 rounded-full border", getScoreBadge())}>
              {score} / 100
            </span>
          </div>
        );
      },
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: () => (!isDriverRole ? <span className="sr-only">Actions</span> : null),
      cell: ({ row }) => {
        if (isDriverRole) return null;
        
        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(row.original)}
              title="Edit Driver"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
              onClick={() => onDelete(row.original)}
              title="Delete Driver"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];
};
