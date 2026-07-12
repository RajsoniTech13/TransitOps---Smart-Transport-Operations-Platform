'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { Expense } from '@/types';
import { formatDate } from '@/lib/date';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const getExpenseColumns = (): ColumnDef<Expense>[] => {
  return [
    {
      id: 'category',
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => {
        const cat = row.original.category;
        const getColors = () => {
          switch (cat) {
            case 'Fuel': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
            case 'Toll': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
            case 'Maintenance': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
            case 'Permit': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
            default: return 'bg-muted text-muted-foreground';
          }
        };

        return (
          <Badge variant="outline" className={cn('font-semibold shadow-none rounded-full capitalize', getColors())}>
            {cat}
          </Badge>
        );
      },
    },
    {
      id: 'description',
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground max-w-xs truncate" title={row.original.description}>
          {row.original.description}
        </span>
      ),
    },
    {
      id: 'cost',
      accessorKey: 'cost',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {formatCurrency(row.original.cost)}
        </span>
      ),
    },
    {
      id: 'loggedDate',
      accessorKey: 'loggedDate',
      header: 'Expense Date',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.loggedDate)}
        </span>
      ),
    },
    {
      id: 'tripId',
      accessorKey: 'tripId',
      header: 'Linked Trip',
      cell: ({ row }) => (
        <span className="text-xs font-mono text-muted-foreground bg-muted/40 px-2 py-0.5 rounded">
          {row.original.tripId || 'General Fleet'}
        </span>
      ),
    },
  ];
};
