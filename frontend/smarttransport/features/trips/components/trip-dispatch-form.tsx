'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { tripSchema, type TripFormData } from '@/features/trips/schemas/trip.schemas';
import { useTripStore } from '@/store/trip.store';
import { useAvailableResources } from '@/features/trips/hooks/use-available-resources';

interface TripDispatchFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function TripDispatchForm({ isOpen, onOpenChange, onSuccess }: TripDispatchFormProps) {
  const { dispatchTrip } = useTripStore();
  const { vehicles, drivers, isLoading: resourcesLoading } = useAvailableResources();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [capacityError, setCapacityError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema) as any,
    defaultValues: {
      source: '',
      destination: '',
      cargoWeight: 0,
      plannedDistance: 0,
      revenue: 0,
    },
  });

  const vehicleIdValue = watch('vehicleId');
  const driverIdValue = watch('driverId');

  // Business logic: check capacity in real-time
  const cargoWeightValue = watch('cargoWeight');
  const selectedVehicle = vehicles.find((v) => v.id === vehicleIdValue);

  if (selectedVehicle && cargoWeightValue > selectedVehicle.maxLoadCapacity && !capacityError) {
    setCapacityError(`Warning: Exceeds vehicle capacity of \${selectedVehicle.maxLoadCapacity} kg`);
  } else if ((!selectedVehicle || cargoWeightValue <= selectedVehicle.maxLoadCapacity) && capacityError) {
    setCapacityError(null);
  }

  const onSubmit = async (data: TripFormData) => {
    setIsSubmitting(true);
    setCapacityError(null);
    try {
      await dispatchTrip(data);
      toast.success('Trip dispatched successfully');
      reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error((error as Error).message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>Dispatch New Trip</SheetTitle>
            <SheetDescription>
              Assign a vehicle and driver to a new route.
            </SheetDescription>
          </SheetHeader>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6 pt-2">
            <div className="space-y-6">
              {/* Route Information */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium border-b pb-2">Route Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source">Source</Label>
                    <Input id="source" placeholder="e.g. New York" {...register('source')} />
                    {errors.source && <p className="text-sm text-destructive">{errors.source.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination</Label>
                    <Input id="destination" placeholder="e.g. Boston" {...register('destination')} />
                    {errors.destination && <p className="text-sm text-destructive">{errors.destination.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="plannedDistance">Distance (km)</Label>
                    <Input id="plannedDistance" type="number" {...register('plannedDistance')} />
                    {errors.plannedDistance && <p className="text-sm text-destructive">{errors.plannedDistance.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="revenue">Expected Revenue (₹)</Label>
                    <Input id="revenue" type="number" {...register('revenue')} />
                    {errors.revenue && <p className="text-sm text-destructive">{errors.revenue.message}</p>}
                  </div>
                </div>
              </div>

              {/* Assignment Information */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium border-b pb-2">Assignment</h4>
                
                <div className="space-y-2">
                  <Label htmlFor="vehicleId">Vehicle</Label>
                  <Select 
                    value={vehicleIdValue ? vehicleIdValue.toString() : ''} 
                    onValueChange={(val) => {
                      if (val) setValue('vehicleId', parseInt(val, 10), { shouldValidate: true });
                    }}
                    disabled={resourcesLoading}
                  >
                    <SelectTrigger className={errors.vehicleId ? 'border-destructive' : ''}>
                      <SelectValue placeholder={resourcesLoading ? "Loading..." : "Select available vehicle"} />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map(v => (
                        <SelectItem key={v.id} value={v.id.toString()}>
                          {v.registrationNumber} - {v.vehicleName} (Max: {v.maxLoadCapacity}kg)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.vehicleId && <p className="text-sm text-destructive">{errors.vehicleId.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driverId">Driver</Label>
                  <Select 
                    value={driverIdValue ? driverIdValue.toString() : ''} 
                    onValueChange={(val) => {
                      if (val) setValue('driverId', parseInt(val, 10), { shouldValidate: true });
                    }}
                    disabled={resourcesLoading}
                  >
                    <SelectTrigger className={errors.driverId ? 'border-destructive' : ''}>
                      <SelectValue placeholder={resourcesLoading ? "Loading..." : "Select available driver"} />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map(d => (
                        <SelectItem key={d.id} value={d.id.toString()}>
                          {d.name} (Score: {d.safetyScore})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.driverId && <p className="text-sm text-destructive">{errors.driverId.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cargoWeight">Cargo Weight (kg)</Label>
                  <Input id="cargoWeight" type="number" {...register('cargoWeight')} />
                  {errors.cargoWeight && <p className="text-sm text-destructive">{errors.cargoWeight.message}</p>}
                  {capacityError && <p className="text-sm font-medium text-destructive mt-1">{capacityError}</p>}
                </div>
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !!capacityError}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Dispatch Trip
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
