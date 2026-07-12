'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Vehicle } from '@/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const vehicleSchema = z.object({
  vehicleName: z.string().min(2, 'Vehicle name is required'),
  registrationNumber: z.string().min(4, 'Registration number is required'),
  type: z.string().min(2, 'Vehicle type is required'),
  maxLoadCapacity: z.coerce.number().min(1, 'Capacity must be greater than 0'),
  odometer: z.coerce.number().min(0, 'Odometer cannot be negative'),
  make: z.string().min(2, 'Manufacturer (make) is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().min(1900, 'Enter a valid year'),
  status: z.enum(['Available', 'On Trip', 'In Shop', 'Retired']),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

interface VehicleFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: VehicleFormValues) => Promise<void>;
  initialData?: Vehicle | null;
}

export function VehicleFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
  initialData,
}: VehicleFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema) as any,
    defaultValues: {
      vehicleName: '',
      registrationNumber: '',
      type: '',
      maxLoadCapacity: 0,
      odometer: 0,
      make: '',
      model: '',
      year: new Date().getFullYear(),
      status: 'Available',
    },
  });

  // Watch status value for Select component
  const statusValue = watch('status');

  // Reset form when initialData changes or modal closes/opens
  useEffect(() => {
    if (initialData) {
      reset({
        vehicleName: initialData.vehicleName,
        registrationNumber: initialData.registrationNumber,
        type: initialData.type,
        maxLoadCapacity: initialData.maxLoadCapacity,
        odometer: initialData.odometer,
        make: initialData.make,
        model: initialData.model,
        year: initialData.year,
        status: initialData.status,
      });
    } else {
      reset({
        vehicleName: '',
        registrationNumber: '',
        type: '',
        maxLoadCapacity: 0,
        odometer: 0,
        make: '',
        model: '',
        year: new Date().getFullYear(),
        status: 'Available',
      });
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = async (data: VehicleFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
    } catch (error) {
      // Error handled by parent page via toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>{initialData ? 'Edit Vehicle' : 'Add Vehicle'}</SheetTitle>
            <SheetDescription>
              {initialData
                ? 'Modify the vehicle details below. Click save when done.'
                : 'Create a new vehicle record in the operations registry.'}
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 px-6 py-2">
            <div className="space-y-4 pb-6">
              <div className="space-y-2">
                <Label htmlFor="vehicleName">Vehicle Display Name</Label>
                <Input
                  id="vehicleName"
                  placeholder="e.g. Tata Heavy Tipper"
                  {...register('vehicleName')}
                />
                {errors.vehicleName && (
                  <p className="text-xs text-destructive">{errors.vehicleName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="registrationNumber">Registration Number (Plate)</Label>
                <Input
                  id="registrationNumber"
                  placeholder="e.g. MH-12-PQ-9876"
                  {...register('registrationNumber')}
                />
                {errors.registrationNumber && (
                  <p className="text-xs text-destructive">{errors.registrationNumber.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="make">Manufacturer (Make)</Label>
                  <Input id="make" placeholder="e.g. Tata" {...register('make')} />
                  {errors.make && (
                    <p className="text-xs text-destructive">{errors.make.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input id="model" placeholder="e.g. Prima 4930" {...register('model')} />
                  {errors.model && (
                    <p className="text-xs text-destructive">{errors.model.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Vehicle Type</Label>
                  <Input id="type" placeholder="e.g. Tipper Truck" {...register('type')} />
                  {errors.type && (
                    <p className="text-xs text-destructive">{errors.type.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year">Manufacturing Year</Label>
                  <Input id="year" type="number" {...register('year')} />
                  {errors.year && (
                    <p className="text-xs text-destructive">{errors.year.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxLoadCapacity">Max Cargo Capacity (kg)</Label>
                  <Input id="maxLoadCapacity" type="number" {...register('maxLoadCapacity')} />
                  {errors.maxLoadCapacity && (
                    <p className="text-xs text-destructive">{errors.maxLoadCapacity.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="odometer">Odometer (km)</Label>
                  <Input id="odometer" type="number" {...register('odometer')} />
                  {errors.odometer && (
                    <p className="text-xs text-destructive">{errors.odometer.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Operational Status</Label>
                <Select
                  value={statusValue}
                  onValueChange={(val) =>
                    setValue('status', val as any, { shouldValidate: true })
                  }
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available">Available</SelectItem>
                    <SelectItem value="On Trip">On Trip</SelectItem>
                    <SelectItem value="In Shop">In Shop</SelectItem>
                    <SelectItem value="Retired">Retired</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-xs text-destructive">{errors.status.message}</p>
                )}
              </div>
            </div>
          </ScrollArea>

          <div className="p-6 border-t bg-muted/20 flex justify-end gap-3 shrink-0">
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
              {initialData ? 'Save Changes' : 'Add Vehicle'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
