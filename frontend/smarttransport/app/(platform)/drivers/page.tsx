'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { Driver } from '@/types';
import { DataTable } from '@/components/drivers/data-table';
import { getColumns } from '@/components/drivers/columns';
import { DriverFormSheet } from '@/components/drivers/driver-form-sheet';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { Plus, Loader2, ShieldAlert } from 'lucide-react';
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

export default function DriversPage() {
  const { user } = useAuthStore();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sheet States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeDriver, setActiveDriver] = useState<Driver | null>(null);

  // Delete States
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // RBAC Access Restriction: Hide page from Financial Analyst
  const hasAccess = user?.role !== 'Financial Analyst';

  const fetchDrivers = async () => {
    if (!hasAccess) return;
    setIsLoading(true);
    try {
      const data = await apiService.getDrivers();
      setDrivers(data);
    } catch (err) {
      toast.error('Failed to load drivers', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [hasAccess]);

  const columns = useMemo(() => {
    return getColumns(
      (driver) => {
        setActiveDriver(driver);
        setIsFormOpen(true);
      },
      (driver) => {
        setDriverToDelete(driver);
        setIsDeleteOpen(true);
      },
      user?.role || 'Driver'
    );
  }, [user]);

  if (!hasAccess) {
    return (
      <div className="flex h-[calc(100vh-12rem)] w-full items-center justify-center">
        <EmptyState
          icon={ShieldAlert}
          title="Access Restricted"
          description={`Your role (${user?.role}) does not have permission to view Driver Management.`}
        />
      </div>
    );
  }

  const handleCreateOrUpdate = async (data: Omit<Driver, 'id'>) => {
    try {
      if (activeDriver) {
        await apiService.updateDriver(activeDriver.id, data);
        toast.success('Driver Updated', {
          description: `${data.name}'s record has been updated successfully.`,
        });
      } else {
        await apiService.createDriver(data);
        toast.success('Driver Registered', {
          description: `${data.name} has been added as a certified driver.`,
        });
      }
      fetchDrivers();
    } catch (err) {
      toast.error('Mutation Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const handleDeleteConfirm = async () => {
    if (!driverToDelete) return;
    try {
      await apiService.deleteDriver(driverToDelete.id);
      toast.success('Driver Record Deleted', {
        description: `${driverToDelete.name} has been removed from the registry.`,
      });
      fetchDrivers();
    } catch (err) {
      toast.error('Delete Failed', {
        description: (err as Error).message,
      });
    } finally {
      setIsDeleteOpen(false);
      setDriverToDelete(null);
    }
  };

  const isDriverRole = user?.role === 'Driver';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Driver Management</h1>
          <p className="text-sm text-muted-foreground">Monitor safety scores, license expirations, and work status.</p>
        </div>
        {!isDriverRole && (
          <Button
            onClick={() => {
              setActiveDriver(null);
              setIsFormOpen(true);
            }}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Driver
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
          data={drivers}
          searchPlaceholder="Search drivers by name..."
        />
      )}

      {/* Driver Form FormSheet */}
      <DriverFormSheet
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdate}
        initialData={activeDriver}
      />

      {/* Delete Confirmation Alert */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete driver{' '}
              <span className="font-semibold text-foreground">{driverToDelete?.name}</span>{' '}
              and remove their license, contact details, and logs from the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDriverToDelete(null)}>Cancel</AlertDialogCancel>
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
