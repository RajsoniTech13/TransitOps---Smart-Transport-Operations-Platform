'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { FuelLog, Vehicle } from '@/types';
import { formatDate } from '@/lib/date';
import { formatCurrency } from '@/lib/utils';

export const getFuelColumns = (vehicles: Vehicle[]): ColumnDef<FuelLog>[] => {
  const getVehicleDisplay = (id: string) => {
    const v = vehicles.find((vehicle) => vehicle.id === id);
    return v ? `${v.registrationNumber} (${v.vehicleName})` : id;
  };

  return [
    {
      id: 'vehicleId',
      accessorKey: 'vehicleId',
      header: 'Vehicle',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {getVehicleDisplay(row.original.vehicleId)}
        </span>
      ),
    },
    {
      id: 'volume',
      accessorKey: 'volume',
      header: 'Fuel Volume',
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {row.original.volume.toLocaleString()} L
        </span>
      ),
    },
    {
      id: 'cost',
      accessorKey: 'cost',
      header: 'Refuel Cost',
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {formatCurrency(row.original.cost)}
        </span>
      ),
    },
    {
      id: 'odometer',
      accessorKey: 'odometer',
      header: 'Odometer (km)',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.odometer.toLocaleString()} km
        </span>
      ),
    },
    {
      id: 'loggedDate',
      accessorKey: 'loggedDate',
      header: 'Refuel Date',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.loggedDate)}
        </span>
      ),
    },
  ];
};
