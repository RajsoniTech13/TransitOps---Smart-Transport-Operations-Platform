'use client';

<<<<<<< HEAD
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
            <DropdownMenuTrigger render={
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            } />
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem render={
                <Link href={`/vehicles/\${vehicle.id}`}>
                  <FileText className="mr-2 size-4" /> View details
                </Link>
              } />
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
=======
import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import type { Vehicle } from '@/types';
import { DataTable } from '@/components/vehicles/data-table';
import { getColumns } from '@/components/vehicles/columns';
import { VehicleFormSheet } from '@/components/vehicles/vehicle-form-sheet';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function VehiclesPage() {
  const { user } = useAuthStore();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sheet States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeVehicle, setActiveVehicle] = useState<Vehicle | null>(null);

  // Delete Alert States
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const fetchVehicles = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getVehicles();
      setVehicles(data);
    } catch (err) {
      toast.error('Failed to load vehicles', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleCreateOrUpdate = async (data: Omit<Vehicle, 'id'>) => {
    try {
      if (activeVehicle) {
        await apiService.updateVehicle(activeVehicle.id, data);
        toast.success('Vehicle Updated', {
          description: `${data.registrationNumber} has been updated successfully.`,
        });
      } else {
        await apiService.createVehicle(data);
        toast.success('Vehicle Registered', {
          description: `${data.registrationNumber} has been added to the fleet.`,
        });
      }
      fetchVehicles();
    } catch (err) {
      toast.error('Mutation Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const handleDeleteConfirm = async () => {
    if (!vehicleToDelete) return;
    try {
      await apiService.deleteVehicle(vehicleToDelete.id);
      toast.success('Vehicle Deleted', {
        description: `${vehicleToDelete.registrationNumber} has been removed from the registry.`,
      });
      fetchVehicles();
    } catch (err) {
      toast.error('Delete Failed', {
        description: (err as Error).message,
      });
    } finally {
      setIsDeleteOpen(false);
      setVehicleToDelete(null);
    }
  };

  // Configure callbacks for columns
  const columns = useMemo(() => {
    return getColumns(
      (vehicle) => {
        setActiveVehicle(vehicle);
        setIsFormOpen(true);
      },
      (vehicle) => {
        setVehicleToDelete(vehicle);
        setIsDeleteOpen(true);
      },
      user?.role || 'Driver'
    );
  }, [user]);

  const isDriver = user?.role === 'Driver';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Vehicles Registry</h1>
          <p className="text-sm text-muted-foreground">Manage and track fleet assets, types, and conditions.</p>
        </div>
        {!isDriver && (
          <Button
            onClick={() => {
              setActiveVehicle(null);
              setIsFormOpen(true);
            }}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={vehicles}
          searchPlaceholder="Search vehicles by registration plate..."
        />
      )}

      {/* Vehicle Form FormSheet */}
      <VehicleFormSheet
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdate}
        initialData={activeVehicle}
      />

      {/* Delete Confirmation Alert */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete vehicle{' '}
              <span className="font-semibold text-foreground">
                {vehicleToDelete?.registrationNumber} ({vehicleToDelete?.vehicleName})
              </span>{' '}
              and remove its records from our fleet indexes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setVehicleToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
    </div>
  );
}
