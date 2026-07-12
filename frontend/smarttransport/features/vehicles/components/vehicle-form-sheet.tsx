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

import { vehicleSchema, type VehicleFormData } from '@/features/vehicles/schemas/vehicle.schemas';
import { useVehicleStore } from '@/store/vehicle.store';
import type { Vehicle } from '@/types/database.types';

interface VehicleFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Vehicle | null; // null means create mode
}

export function VehicleFormSheet({ isOpen, onOpenChange, vehicle }: VehicleFormSheetProps) {
  const { createVehicle, updateVehicle } = useVehicleStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema) as any,
    defaultValues: {
      vehicleName: '',
      registrationNumber: '',
      model: '',
      type: '',
      maxLoadCapacity: 1000,
      acquisitionCost: 0,
      region: '',
    },
  });

  const typeValue = watch('type');

  // Reset form when opening/closing or changing vehicle
  useEffect(() => {
    if (vehicle) {
      reset({
        vehicleName: vehicle.vehicleName,
        registrationNumber: vehicle.registrationNumber,
        model: vehicle.model,
        type: vehicle.type,
        maxLoadCapacity: vehicle.maxLoadCapacity,
        acquisitionCost: vehicle.acquisitionCost,
        region: vehicle.region,
      });
    } else {
      reset({
        vehicleName: '',
        registrationNumber: '',
        model: '',
        type: '',
        maxLoadCapacity: 1000,
        acquisitionCost: 0,
        region: '',
      });
    }
  }, [vehicle, reset, isOpen]);

  const onSubmit = async (data: VehicleFormData) => {
    setIsSubmitting(true);
    try {
      if (vehicle) {
        await updateVehicle(vehicle.id, data);
        toast.success('Vehicle updated successfully');
      } else {
        await createVehicle(data);
        toast.success('Vehicle created successfully');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>{vehicle ? 'Edit Vehicle' : 'Add Vehicle'}</SheetTitle>
            <SheetDescription>
              {vehicle ? 'Update details for this vehicle.' : 'Add a new vehicle to your fleet.'}
            </SheetDescription>
          </SheetHeader>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6 pt-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="registrationNumber">Registration Number</Label>
                <Input
                  id="registrationNumber"
                  placeholder="e.g. REG-1234"
                  {...register('registrationNumber')}
                  aria-invalid={!!errors.registrationNumber}
                />
                {errors.registrationNumber && <p className="text-sm text-destructive">{errors.registrationNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleName">Vehicle Name</Label>
                <Input
                  id="vehicleName"
                  placeholder="e.g. Fleet-1"
                  {...register('vehicleName')}
                  aria-invalid={!!errors.vehicleName}
                />
                {errors.vehicleName && <p className="text-sm text-destructive">{errors.vehicleName.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    placeholder="e.g. Volvo FH16"
                    {...register('model')}
                  />
                  {errors.model && <p className="text-sm text-destructive">{errors.model.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select 
                    value={typeValue} 
                    onValueChange={(val) => {
                      if (val) setValue('type', val, { shouldValidate: true });
                    }}
                  >
                    <SelectTrigger id="type" className={errors.type ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Heavy Truck">Heavy Truck</SelectItem>
                      <SelectItem value="Medium Truck">Medium Truck</SelectItem>
                      <SelectItem value="Van">Van</SelectItem>
                      <SelectItem value="Bus">Bus</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxLoadCapacity">Capacity (kg)</Label>
                  <Input
                    id="maxLoadCapacity"
                    type="number"
                    {...register('maxLoadCapacity')}
                  />
                  {errors.maxLoadCapacity && <p className="text-sm text-destructive">{errors.maxLoadCapacity.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="acquisitionCost">Acquisition Cost (₹)</Label>
                  <Input
                    id="acquisitionCost"
                    type="number"
                    {...register('acquisitionCost')}
                  />
                  {errors.acquisitionCost && <p className="text-sm text-destructive">{errors.acquisitionCost.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="region">Operating Region</Label>
                <Input
                  id="region"
                  placeholder="e.g. North, South"
                  {...register('region')}
                />
                {errors.region && <p className="text-sm text-destructive">{errors.region.message}</p>}
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {vehicle ? 'Save Changes' : 'Create Vehicle'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
