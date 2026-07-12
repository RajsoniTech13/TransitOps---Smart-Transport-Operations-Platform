'use client';

import { useState, useEffect } from 'react';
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

import { fuelSchema, type FuelFormData } from '@/features/fuel/schemas/fuel.schemas';
import { useFuelStore } from '@/store/fuel.store';
import { useVehicleStore } from '@/store/vehicle.store';
import { useTripStore } from '@/store/trip.store';

interface FuelFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FuelFormSheet({ isOpen, onOpenChange }: FuelFormSheetProps) {
  const { createLog } = useFuelStore();
  const { vehicles, fetchVehicles } = useVehicleStore();
  const { trips, fetchTrips } = useTripStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchVehicles();
      fetchTrips();
    }
  }, [isOpen, fetchVehicles, fetchTrips]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FuelFormData>({
    resolver: zodResolver(fuelSchema) as any,
    defaultValues: {
      liters: 0,
      cost: 0,
    },
  });

  const vehicleIdValue = watch('vehicleId');
  const tripIdValue = watch('tripId');

  // Filter trips for the selected vehicle that are currently dispatched
  const activeTrips = trips.filter(t => t.vehicleId === vehicleIdValue && t.status === 'Dispatched');

  const onSubmit = async (data: FuelFormData) => {
    setIsSubmitting(true);
    try {
      await createLog(data);
      toast.success('Fuel logged successfully');
      reset();
      onOpenChange(false);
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
            <SheetTitle>Log Fuel</SheetTitle>
            <SheetDescription>
              Record a fuel transaction for a vehicle.
            </SheetDescription>
          </SheetHeader>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6 pt-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vehicleId">Vehicle</Label>
                <Select 
                  value={vehicleIdValue ? vehicleIdValue.toString() : ''} 
                  onValueChange={(val) => {
                    if (!val) return;
                    setValue('vehicleId', parseInt(val, 10), { shouldValidate: true });
                    setValue('tripId', undefined); // Reset trip on vehicle change
                  }}
                >
                  <SelectTrigger className={errors.vehicleId ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map(v => (
                      <SelectItem key={v.id} value={v.id.toString()}>
                        {v.registrationNumber} - {v.vehicleName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.vehicleId && <p className="text-sm text-destructive">{errors.vehicleId.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tripId">Associated Trip (Optional)</Label>
                <Select 
                  value={tripIdValue ? tripIdValue.toString() : 'none'} 
                  onValueChange={(val) => {
                    if (val === null) return;
                    setValue('tripId', val === 'none' ? undefined : parseInt(val, 10), { shouldValidate: true });
                  }}
                  disabled={!vehicleIdValue}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an active trip" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (General refill)</SelectItem>
                    {activeTrips.map(t => (
                      <SelectItem key={t.id} value={t.id.toString()}>
                        TRP-{t.id} ({t.source} &rarr; {t.destination})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {activeTrips.length === 0 && vehicleIdValue && (
                  <p className="text-xs text-muted-foreground">No active trips found for this vehicle.</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="liters">Liters</Label>
                  <Input
                    id="liters"
                    type="number"
                    {...register('liters')}
                  />
                  {errors.liters && <p className="text-sm text-destructive">{errors.liters.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Cost (₹)</Label>
                  <Input
                    id="cost"
                    type="number"
                    {...register('cost')}
                  />
                  {errors.cost && <p className="text-sm text-destructive">{errors.cost.message}</p>}
                </div>
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Log Fuel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
