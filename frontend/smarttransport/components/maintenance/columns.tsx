'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { MaintenanceLog, Vehicle } from '@/types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Edit2 } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatCurrency } from '@/lib/utils';

export const getColumns = (
  vehicles: Vehicle[],
  onEdit: (log: MaintenanceLog) => void,
  userRole: string
): ColumnDef<MaintenanceLog>[] => {
  const isDriver = userRole === 'Driver';

  // Helper to get vehicle name or registration by ID
  const getVehicleDisplay = (vehicleId: string) => {
    const v = vehicles.find((vehicle) => vehicle.id === vehicleId);
    return v ? `${v.registrationNumber} (${v.vehicleName})` : vehicleId;
  };

  return [
    {
      id: 'vehicleId',
      accessorKey: 'vehicleId',
      header: 'Vehicle',
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {getVehicleDisplay(row.original.vehicleId)}
        </span>
      ),
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => (
        <span className="text-xs px-2.5 py-0.5 rounded-full border border-border bg-muted/40 font-medium text-muted-foreground">
          {row.original.type}
        </span>
      ),
    },
    {
      id: 'description',
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => (
        <p className="text-sm text-foreground max-w-xs truncate" title={row.original.description}>
          {row.original.description}
        </p>
      ),
    },
    {
      id: 'cost',
      accessorKey: 'cost',
      header: 'Cost',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {formatCurrency(row.original.cost)}
        </span>
      ),
    },
    {
      id: 'loggedDate',
      accessorKey: 'loggedDate',
      header: 'Logged Date',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.loggedDate)}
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
          <div className="flex items-center justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(row.original)}
              title="Edit Maintenance Log"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];
};
