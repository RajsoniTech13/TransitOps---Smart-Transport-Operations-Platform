'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { Document, Vehicle } from '@/types';
import { formatDate } from '@/lib/date';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { parseISO, isBefore, addDays } from 'date-fns';
import { cn } from '@/lib/utils';

export const getDocumentColumns = (vehicles: Vehicle[]): ColumnDef<Document>[] => {
  const getVehicleDisplay = (id: string) => {
    const v = vehicles.find((vehicle) => vehicle.id === id);
    return v ? `${v.registrationNumber} (${v.vehicleName})` : id;
  };

  return [
    {
      id: 'title',
      accessorKey: 'title',
      header: 'Document Name',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {row.original.title}
        </span>
      ),
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => (
        <Badge variant="outline" className="font-medium text-xs rounded-full">
          {row.original.type}
        </Badge>
      ),
    },
    {
      id: 'entityId',
      accessorKey: 'entityId',
      header: 'Assigned Vehicle',
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {getVehicleDisplay(row.original.entityId)}
        </span>
      ),
    },
    {
      id: 'expiryDate',
      accessorKey: 'expiryDate',
      header: 'Expiry Date',
      cell: ({ row }) => {
        const expiryStr = row.original.expiryDate;
        if (!expiryStr) return <span className="text-muted-foreground">-</span>;

        const expiryDate = parseISO(expiryStr);
        const today = new Date();
        const isExpired = isBefore(expiryDate, today);
        const isExpiringSoon = isBefore(expiryDate, addDays(today, 30)) && !isExpired;

        return (
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <span
              className={cn(
                isExpired && 'text-rose-600 dark:text-rose-400 font-semibold',
                isExpiringSoon && 'text-amber-600 dark:text-amber-400 font-semibold',
                !isExpired && !isExpiringSoon && 'text-muted-foreground'
              )}
            >
              {formatDate(expiryStr)}
            </span>
            {isExpired && (
              <span title="Expired compliance document">
                <AlertTriangle className="h-4 w-4 text-rose-500" />
              </span>
            )}
            {isExpiringSoon && (
              <span title="Expiring within 30 days">
                <Clock className="h-4 w-4 text-amber-500" />
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Compliance Status',
      cell: ({ row }) => {
        const status = row.original.status;
        const getColors = () => {
          switch (status) {
            case 'Valid': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
            case 'Expiring Soon': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
            case 'Expired': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
            default: return 'bg-muted text-muted-foreground';
          }
        };

        return (
          <Badge variant="outline" className={cn('font-semibold rounded-full shadow-none', getColors())}>
            {status}
          </Badge>
        );
      },
    },
  ];
};
