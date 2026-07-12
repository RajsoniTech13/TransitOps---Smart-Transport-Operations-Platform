'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { Vehicle } from '@/types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2 } from 'lucide-react';

export const getColumns = (
  onEdit: (vehicle: Vehicle) => void,
  onDelete: (vehicle: Vehicle) => void,
  userRole: string
): ColumnDef<Vehicle>[] => {
  const isDriver = userRole === 'Driver';

  return [
    {
      id: 'registrationNumber',
      accessorKey: 'registrationNumber',
      header: 'Reg. Number',
      cell: ({ row }) => (
        <span className="font-mono text-sm font-semibold text-foreground">
          {row.original.registrationNumber}
        </span>
      ),
    },
    {
      id: 'vehicleName',
      accessorKey: 'vehicleName',
      header: 'Name / Model',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{row.original.vehicleName}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.make} • {row.original.model}
          </span>
        </div>
      ),
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: 'Type',
    },
    {
      id: 'maxLoadCapacity',
      accessorKey: 'maxLoadCapacity',
      header: 'Max Capacity',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.maxLoadCapacity.toLocaleString()} kg
        </span>
      ),
    },
    {
      id: 'odometer',
      accessorKey: 'odometer',
      header: 'Odometer',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.odometer.toLocaleString()} km
        </span>
      ),
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: () => (!isDriver ? <span className="sr-only">Actions</span> : null),
      cell: ({ row }) => {
        if (isDriver) return null;
        
        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(row.original)}
              title="Edit Vehicle"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
              onClick={() => onDelete(row.original)}
              title="Delete Vehicle"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];
};
