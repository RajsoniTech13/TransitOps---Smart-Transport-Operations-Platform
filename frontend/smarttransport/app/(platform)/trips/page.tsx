'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { Trip, Vehicle, Driver } from '@/types';
import { DataTable } from '@/components/trips/data-table';
import { getColumns } from '@/components/trips/columns';
import { DispatchFormSheet } from '@/components/trips/dispatch-form-sheet';
import { CompleteTripDialog } from '@/components/trips/complete-trip-dialog';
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

export default function TripsPage() {
  const { user } = useAuthStore();
  
  // Data States
  const [trips, setTrips] = useState<Trip[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dispatch sheet state
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);

  // Complete Dialog state
  const [tripToComplete, setTripToComplete] = useState<Trip | null>(null);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);

  // Cancel Dialog state
  const [tripToCancel, setTripToCancel] = useState<Trip | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [tripsData, vehiclesData, driversData] = await Promise.all([
        apiService.getTrips(),
        apiService.getVehicles(),
        apiService.getDrivers(),
      ]);
      setTrips(tripsData);
      setVehicles(vehiclesData);
      setDrivers(driversData);
    } catch (err) {
      toast.error('Failed to load dispatch board data', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDispatchNewTrip = async (data: Omit<Trip, 'id' | 'status'>) => {
    try {
      await apiService.dispatchTrip(data);
      toast.success('Trip Dispatched', {
        description: 'Driver and Vehicle statuses updated to active.',
      });
      loadData();
    } catch (err) {
      toast.error('Dispatch Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const handleDispatchDraft = async (trip: Trip) => {
    try {
      await apiService.updateTripStatus(trip.id, 'Active');
      toast.success('Trip Dispatched', {
        description: 'Trip changed from Draft to Dispatched successfully.',
      });
      loadData();
    } catch (err) {
      toast.error('Dispatch Failed', {
        description: (err as Error).message,
      });
    }
  };

  const handleCompleteTrip = async (completionData: { endOdometer: number; fuelConsumed: number }) => {
    if (!tripToComplete) return;
    try {
      await apiService.updateTripStatus(tripToComplete.id, 'Completed', completionData);
      toast.success('Trip Completed', {
        description: 'Odometer logged, fuel costs aggregated, resources released.',
      });
      loadData();
    } catch (err) {
      toast.error('Completion Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const handleCancelTrip = async () => {
    if (!tripToCancel) return;
    try {
      await apiService.updateTripStatus(tripToCancel.id, 'Cancelled');
      toast.success('Trip Cancelled', {
        description: 'Driver and Vehicle released back to Available.',
      });
      loadData();
    } catch (err) {
      toast.error('Cancellation Failed', {
        description: (err as Error).message,
      });
    } finally {
      setIsCancelOpen(false);
      setTripToCancel(null);
    }
  };

  // Find vehicle associated with the trip to complete (needed to check mileage)
  const vehicleForCompletion = useMemo(() => {
    if (!tripToComplete) return null;
    return vehicles.find((v) => v.id === tripToComplete.vehicleId) || null;
  }, [tripToComplete, vehicles]);

  const columns = useMemo(() => {
    return getColumns(
      vehicles,
      drivers,
      handleDispatchDraft,
      (trip) => {
        setTripToComplete(trip);
        setIsCompleteOpen(true);
      },
      (trip) => {
        setTripToCancel(trip);
        setIsCancelOpen(true);
      },
      user?.role || 'Driver'
    );
  }, [vehicles, drivers, user]);

  const isDriver = user?.role === 'Driver';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Trip Dispatch Engine</h1>
          <p className="text-sm text-muted-foreground font-normal">
            Manage active routes, dispatch drafts, and track weight capacity utilizations.
          </p>
        </div>
        {!isDriver && (
          <Button
            onClick={() => {
              setIsDispatchOpen(true);
            }}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Dispatch Trip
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
          data={trips}
          searchPlaceholder="Search active destinations..."
        />
      )}

      {/* Dispatch form sheet */}
      <DispatchFormSheet
        isOpen={isDispatchOpen}
        onOpenChange={setIsDispatchOpen}
        onSubmit={handleDispatchNewTrip}
        vehicles={vehicles}
        drivers={drivers}
      />

      {/* Complete Trip dialog */}
      <CompleteTripDialog
        isOpen={isCompleteOpen}
        onOpenChange={setIsCompleteOpen}
        onSubmit={handleCompleteTrip}
        trip={tripToComplete}
        vehicle={vehicleForCompletion}
      />

      {/* Cancel Trip alert confirmation */}
      <AlertDialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Cancel active dispatch route from{' '}
              <span className="font-semibold text-foreground">{tripToCancel?.source}</span> to{' '}
              <span className="font-semibold text-foreground">{tripToCancel?.destination}</span>. 
              The driver and vehicle allocated to this trip will be instantly released back to the Available pool.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTripToCancel(null)}>Keep Trip Active</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleCancelTrip}
            >
              Cancel Trip
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
