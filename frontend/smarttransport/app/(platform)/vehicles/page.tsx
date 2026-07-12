'use client';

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
    </div>
  );
}
