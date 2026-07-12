'use client';

import {  useState, useEffect } from 'react';
import { useVehicleStore } from '@/store/vehicle.store';
import { PageHeader, DataTable, EmptyState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, Edit, Trash, FileText } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { Vehicle } from '@/types/database.types';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils';
import { VehicleFormSheet } from '@/features/vehicles/components/vehicle-form-sheet';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

export default function VehiclesPage() {
  const { vehicles, isLoading, fetchVehicles } = useVehicleStore();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleEdit = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedVehicle(null);
    setIsFormOpen(true);
  };

  const columns: ColumnDef<Vehicle>[] = [
    {
      accessorKey: 'registrationNumber',
      header: 'Registration',
      cell: ({ row }) => <div className="font-medium">{row.getValue('registrationNumber')}</div>,
    },
    {
      accessorKey: 'vehicleName',
      header: 'Name',
    },
    {
      accessorKey: 'type',
      header: 'Type',
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'region',
      header: 'Region',
    },
    {
      accessorKey: 'maxLoadCapacity',
      header: 'Capacity (kg)',
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('maxLoadCapacity'));
        return <div className="text-right font-medium">{amount.toLocaleString()}</div>;
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const vehicle = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href={`/vehicles/\${vehicle.id}`}>
                  <FileText className="mr-2 size-4" /> View details
                </Link>
              </DropdownMenuItem>
              {can('update', 'vehicles') && (
                <DropdownMenuItem onClick={() => handleEdit(vehicle)}>
                  <Edit className="mr-2 size-4" /> Edit vehicle
                </DropdownMenuItem>
              )}
              {can('delete', 'vehicles') && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive">
                    <Trash className="mr-2 size-4" /> Delete vehicle
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (!can('view', 'vehicles')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view vehicles."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Vehicles"
        description="Manage your fleet vehicles and equipment."
        actions={
          can('create', 'vehicles') ? (
            <Button onClick={handleCreate}>
              <Plus className="mr-2 size-4" /> Add Vehicle
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={vehicles}
        searchKey="registrationNumber"
        filters={[
          {
            column: 'status',
            title: 'Status',
            options: [
              { label: 'Available', value: 'Available' },
              { label: 'On Trip', value: 'On Trip' },
              { label: 'In Shop', value: 'In Shop' },
              { label: 'Retired', value: 'Retired' },
            ],
          },
          {
            column: 'type',
            title: 'Type',
            options: [
              { label: 'Heavy Truck', value: 'Heavy Truck' },
              { label: 'Medium Truck', value: 'Medium Truck' },
              { label: 'Van', value: 'Van' },
              { label: 'Bus', value: 'Bus' },
            ],
          },
        ]}
      />

      <VehicleFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        vehicle={selectedVehicle}
      />
    </div>
  );
}
