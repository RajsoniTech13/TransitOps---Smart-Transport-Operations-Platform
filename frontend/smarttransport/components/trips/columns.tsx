'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { Trip, Vehicle, Driver } from '@/types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Play, CheckCircle, XCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export const getColumns = (
  vehicles: Vehicle[],
  drivers: Driver[],
  onDispatch: (trip: Trip) => void,
  onComplete: (trip: Trip) => void,
  onCancel: (trip: Trip) => void,
  userRole: string
): ColumnDef<Trip>[] => {
  const isDriverRole = userRole === 'Driver';

  const getVehicleReg = (id: string) => {
    const v = vehicles.find((vehicle) => vehicle.id === id);
    return v ? `${v.registrationNumber} (${v.vehicleName})` : id;
  };

  const getDriverName = (id: string) => {
    const d = drivers.find((driver) => driver.id === id);
    return d ? d.name : id;
  };

  return [
    {
      id: 'route',
      header: 'Route (Origin → Destination)',
      cell: ({ row }) => (
        <div className="flex flex-col text-sm">
          <span className="font-semibold text-foreground">{row.original.source}</span>
          <span className="text-xs text-muted-foreground">to {row.original.destination}</span>
        </div>
      ),
    },
    {
      id: 'vehicle',
      header: 'Assigned Vehicle',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground">
          {getVehicleReg(row.original.vehicleId)}
        </span>
      ),
    },
    {
      id: 'driver',
      header: 'Assigned Driver',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground">
          {getDriverName(row.original.driverId)}
        </span>
      ),
    },
    {
      id: 'cargoWeight',
      accessorKey: 'cargoWeight',
      header: 'Cargo Weight',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.cargoWeight.toLocaleString()} kg
        </span>
      ),
    },
    {
      id: 'plannedDistance',
      accessorKey: 'plannedDistance',
      header: 'Distance',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.plannedDistance.toLocaleString()} km
        </span>
      ),
    },
    {
      id: 'revenue',
      accessorKey: 'revenue',
      header: 'Revenue',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {formatCurrency(row.original.revenue)}
        </span>
      ),
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const mappedStatus = 
          row.original.status === 'Pending' ? 'Draft' : 
          row.original.status === 'Active' ? 'Dispatched' : 
          row.original.status;
        return <StatusBadge status={mappedStatus as any} />;
      },
    },
    {
      id: 'actions',
      header: () => (!isDriverRole ? <span className="sr-only">Actions</span> : null),
      cell: ({ row }) => {
        if (isDriverRole) return null;
        
        const trip = row.original;
        const isPending = trip.status === 'Pending';
        const isActive = trip.status === 'Active';
        const isFinal = trip.status === 'Completed' || trip.status === 'Cancelled';

        if (isFinal) return null;

        return (
          <div className="flex items-center justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted outline-none transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open Menu</span>
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-48">
                {isPending && (
                  <DropdownMenuItem onClick={() => onDispatch(trip)} className="text-primary focus:text-primary">
                    <Play className="mr-2 h-4 w-4" />
                    <span>Dispatch Trip</span>
                  </DropdownMenuItem>
                )}
                {isActive && (
                  <>
                    <DropdownMenuItem onClick={() => onComplete(trip)} className="text-emerald-600 dark:text-emerald-400 focus:text-emerald-600">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      <span>Complete Trip</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onCancel(trip)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                      <XCircle className="mr-2 h-4 w-4" />
                      <span>Cancel Trip</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
};
