'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

import { tripCompleteSchema, type TripCompleteData } from '@/features/trips/schemas/trip.schemas';
import { useTripStore } from '@/store/trip.store';
import type { Trip } from '@/types/database.types';

interface TripCompleteDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip | null;
}

export function TripCompleteDialog({ isOpen, onOpenChange, trip }: TripCompleteDialogProps) {
  const { completeTrip } = useTripStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TripCompleteData>({
    resolver: zodResolver(tripCompleteSchema) as any,
    defaultValues: {
      endOdometer: 0,
      fuelConsumed: 0,
    },
  });

  const onSubmit = async (data: TripCompleteData) => {
    if (!trip) return;
    
    // Quick validation against start odometer
    if (trip.startOdometer && data.endOdometer <= trip.startOdometer) {
      toast.error('End odometer must be greater than start odometer');
      return;
    }

    setIsSubmitting(true);
    try {
      await completeTrip(trip.id, data);
      toast.success('Trip marked as completed');
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error((error as Error).message || 'Failed to complete trip');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Complete Trip</AlertDialogTitle>
          <AlertDialogDescription>
            Record the final odometer reading and fuel consumed to complete this trip.
            The vehicle and driver will become available again.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="endOdometer">End Odometer</Label>
              <Input
                id="endOdometer"
                type="number"
                placeholder={`> \${trip?.startOdometer || 0}`}
                {...register('endOdometer')}
              />
              {errors.endOdometer && <p className="text-sm text-destructive">{errors.endOdometer.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fuelConsumed">Fuel Consumed (Liters)</Label>
              <Input
                id="fuelConsumed"
                type="number"
                {...register('fuelConsumed')}
              />
              {errors.fuelConsumed && <p className="text-sm text-destructive">{errors.fuelConsumed.message}</p>}
            </div>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel type="button" disabled={isSubmitting}>Cancel</AlertDialogCancel>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Complete Trip
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
