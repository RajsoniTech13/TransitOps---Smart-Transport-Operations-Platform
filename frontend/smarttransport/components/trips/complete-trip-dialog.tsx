'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Trip, Vehicle } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface CompleteTripDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { endOdometer: number; fuelConsumed: number }) => Promise<void>;
  trip: Trip | null;
  vehicle: Vehicle | null;
}

export function CompleteTripDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  trip,
  vehicle,
}: CompleteTripDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const completeSchema = z.object({
    endOdometer: z.coerce
      .number()
      .min(1, 'Final odometer reading is required')
      .refine(
        (val) => !vehicle || val > vehicle.odometer,
        {
          message: `Odometer reading must be strictly greater than current reading (${vehicle?.odometer.toLocaleString()} km)`,
        }
      ),
    fuelConsumed: z.coerce.number().min(0, 'Fuel consumed cannot be negative'),
  });

  type CompleteFormValues = z.infer<typeof completeSchema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CompleteFormValues>({
    resolver: zodResolver(completeSchema) as any,
    defaultValues: {
      endOdometer: 0,
      fuelConsumed: 0,
    },
  });

  useEffect(() => {
    if (isOpen && vehicle) {
      reset({
        endOdometer: vehicle.odometer + 100, // mock suggestion
        fuelConsumed: 20,
      });
    }
  }, [isOpen, vehicle, reset]);

  const handleFormSubmit = async (data: CompleteFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
    } catch (err) {
      // Handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Trip</DialogTitle>
          <DialogDescription>
            Enter the final odometer logs and fuel stats to close the dispatch trip record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-2">
          {vehicle && (
            <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground flex justify-between">
              <span>Current Vehicle Odometer:</span>
              <span className="font-semibold text-foreground">{vehicle.odometer.toLocaleString()} km</span>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="endOdometer">Final Odometer Reading (km)</Label>
            <Input
              id="endOdometer"
              type="number"
              placeholder="e.g. 125800"
              {...register('endOdometer')}
            />
            {errors.endOdometer && (
              <p className="text-xs text-destructive">{errors.endOdometer.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuelConsumed">Fuel Consumed (Liters)</Label>
            <Input
              id="fuelConsumed"
              type="number"
              placeholder="e.g. 150"
              {...register('fuelConsumed')}
            />
            {errors.fuelConsumed && (
              <p className="text-xs text-destructive">{errors.fuelConsumed.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Complete Trip
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
