'use client';

import { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Vehicle, Driver, Trip } from '@/types';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Loader2, Check, ChevronsUpDown, AlertTriangle, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseISO, isBefore } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';

const dispatchSchema = z.object({
  source: z.string().min(2, 'Origin source is required'),
  destination: z.string().min(2, 'Destination is required'),
  cargoWeight: z.coerce.number().min(1, 'Cargo weight must be greater than 0 kg'),
  plannedDistance: z.coerce.number().min(1, 'Distance must be greater than 0 km'),
  revenue: z.coerce.number().min(0, 'Revenue cannot be negative'),
  vehicleId: z.string().min(1, 'Please allocate a vehicle'),
  driverId: z.string().min(1, 'Please assign a driver'),
});

type DispatchFormValues = z.infer<typeof dispatchSchema>;

interface DispatchFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DispatchFormValues) => Promise<void>;
  vehicles: Vehicle[];
  drivers: Driver[];
}

export function DispatchFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
  vehicles,
  drivers,
}: DispatchFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehiclePopoverOpen, setVehiclePopoverOpen] = useState(false);
  const [driverPopoverOpen, setDriverPopoverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DispatchFormValues>({
    resolver: zodResolver(dispatchSchema) as any,
    defaultValues: {
      source: '',
      destination: '',
      cargoWeight: 0,
      plannedDistance: 0,
      revenue: 0,
      vehicleId: '',
      driverId: '',
    },
  });

  const cargoWeightValue = watch('cargoWeight');
  const vehicleIdValue = watch('vehicleId');
  const driverIdValue = watch('driverId');

  useEffect(() => {
    if (isOpen) {
      reset({
        source: '',
        destination: '',
        cargoWeight: 0,
        plannedDistance: 0,
        revenue: 0,
        vehicleId: '',
        driverId: '',
      });
    }
  }, [isOpen, reset]);

  // Enforce Vehicle Rules
  const vehicleOptions = useMemo(() => {
    return vehicles.map((v) => {
      const isUnavailable = v.status !== 'Available';
      let reason = '';
      if (v.status === 'On Trip') reason = 'On Trip';
      else if (v.status === 'In Shop') reason = 'In Shop';
      else if (v.status === 'Retired') reason = 'Retired';

      return {
        ...v,
        isUnavailable,
        reason,
      };
    });
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === vehicleIdValue);
  }, [vehicles, vehicleIdValue]);

  // Enforce Driver Rules
  const driverOptions = useMemo(() => {
    return drivers.map((d) => {
      const isExpired = d.licenseExpiryDate ? isBefore(parseISO(d.licenseExpiryDate), new Date()) : false;
      const isUnavailable = d.status !== 'Available' || isExpired;
      
      let reason = '';
      if (d.status === 'Active') reason = 'Active Driving';
      else if (d.status === 'Suspended') reason = 'Suspended';
      else if (isExpired) reason = 'Expired License';

      return {
        ...d,
        isUnavailable,
        reason,
      };
    });
  }, [drivers]);

  const selectedDriver = useMemo(() => {
    return drivers.find((d) => d.id === driverIdValue);
  }, [drivers, driverIdValue]);

  // Live statistics calculations
  const weightUtilization = useMemo(() => {
    if (!selectedVehicle || selectedVehicle.maxLoadCapacity === 0) return 0;
    return Math.round((cargoWeightValue / selectedVehicle.maxLoadCapacity) * 100);
  }, [selectedVehicle, cargoWeightValue]);

  const isCapacityExceeded = useMemo(() => {
    if (!selectedVehicle) return false;
    return cargoWeightValue > selectedVehicle.maxLoadCapacity;
  }, [selectedVehicle, cargoWeightValue]);

  const handleFormSubmit = async (data: DispatchFormValues) => {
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
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>Dispatch New Trip</SheetTitle>
            <SheetDescription>
              Assign a certified driver and available vehicle for operational dispatch.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 px-6 py-2">
            <div className="space-y-4 pb-6">
              {/* Route Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="source">Origin Source</Label>
                  <Input id="source" placeholder="e.g. JNPT Port, Mumbai" {...register('source')} />
                  {errors.source && (
                    <p className="text-xs text-destructive">{errors.source.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input id="destination" placeholder="e.g. NCR Hub, Delhi" {...register('destination')} />
                  {errors.destination && (
                    <p className="text-xs text-destructive">{errors.destination.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 col-span-1">
                  <Label htmlFor="plannedDistance">Distance (km)</Label>
                  <Input id="plannedDistance" type="number" placeholder="500" {...register('plannedDistance')} />
                  {errors.plannedDistance && (
                    <p className="text-xs text-destructive">{errors.plannedDistance.message}</p>
                  )}
                </div>
                <div className="space-y-2 col-span-1">
                  <Label htmlFor="cargoWeight">Cargo Weight (kg)</Label>
                  <Input id="cargoWeight" type="number" placeholder="20000" {...register('cargoWeight')} />
                  {errors.cargoWeight && (
                    <p className="text-xs text-destructive">{errors.cargoWeight.message}</p>
                  )}
                </div>
                <div className="space-y-2 col-span-1">
                  <Label htmlFor="revenue">Revenue (₹)</Label>
                  <Input id="revenue" type="number" placeholder="85000" {...register('revenue')} />
                  {errors.revenue && (
                    <p className="text-xs text-destructive">{errors.revenue.message}</p>
                  )}
                </div>
              </div>

              {/* Searchable Vehicle Combobox */}
              <div className="space-y-2">
                <Label>Allocate Vehicle</Label>
                <Popover open={vehiclePopoverOpen} onOpenChange={setVehiclePopoverOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={vehiclePopoverOpen}
                        className={cn(
                          'w-full justify-between font-normal h-9',
                          !vehicleIdValue && 'text-muted-foreground',
                          errors.vehicleId && 'border-destructive'
                        )}
                      />
                    }
                  >
                    {selectedVehicle
                      ? `${selectedVehicle.registrationNumber} - ${selectedVehicle.vehicleName} (${selectedVehicle.maxLoadCapacity.toLocaleString()}kg capacity)`
                      : 'Search available fleet...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </PopoverTrigger>
                  <PopoverContent className="w-[430px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search active vehicles..." />
                      <CommandList>
                        <CommandEmpty>No vehicles found.</CommandEmpty>
                        <CommandGroup>
                          {vehicleOptions.map((v) => (
                            <CommandItem
                              key={v.id}
                              value={v.registrationNumber}
                              disabled={v.isUnavailable}
                              onSelect={() => {
                                setValue('vehicleId', v.id, { shouldValidate: true });
                                setVehiclePopoverOpen(false);
                              }}
                              className={cn(v.isUnavailable && 'opacity-50 pointer-events-none')}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  vehicleIdValue === v.id ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-1 items-center justify-between text-sm">
                                <span className="font-medium">{v.registrationNumber}</span>
                                <span className="text-muted-foreground truncate max-w-[130px]">{v.vehicleName}</span>
                                {v.isUnavailable ? (
                                  <span className="text-xs text-rose-500 font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                                    {v.reason}
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground font-mono">
                                    Max: {v.maxLoadCapacity.toLocaleString()}kg
                                  </span>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.vehicleId && (
                  <p className="text-xs text-destructive">{errors.vehicleId.message}</p>
                )}
              </div>

              {/* Searchable Driver Combobox */}
              <div className="space-y-2">
                <Label>Assign Certified Driver</Label>
                <Popover open={driverPopoverOpen} onOpenChange={setDriverPopoverOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={driverPopoverOpen}
                        className={cn(
                          'w-full justify-between font-normal h-9',
                          !driverIdValue && 'text-muted-foreground',
                          errors.driverId && 'border-destructive'
                        )}
                      />
                    }
                  >
                    {selectedDriver
                      ? `${selectedDriver.name} (Safety Score: ${selectedDriver.safetyScore}/100)`
                      : 'Search certified drivers...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </PopoverTrigger>
                  <PopoverContent className="w-[430px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search drivers by name..." />
                      <CommandList>
                        <CommandEmpty>No drivers found.</CommandEmpty>
                        <CommandGroup>
                          {driverOptions.map((d) => (
                            <CommandItem
                              key={d.id}
                              value={d.name}
                              disabled={d.isUnavailable}
                              onSelect={() => {
                                setValue('driverId', d.id, { shouldValidate: true });
                                setDriverPopoverOpen(false);
                              }}
                              className={cn(d.isUnavailable && 'opacity-50 pointer-events-none')}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  driverIdValue === d.id ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-1 items-center justify-between text-sm">
                                <span className="font-medium">{d.name}</span>
                                {d.isUnavailable ? (
                                  <span className="text-xs text-rose-500 font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                                    {d.reason}
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    Score: {d.safetyScore}/100
                                  </span>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.driverId && (
                  <p className="text-xs text-destructive">{errors.driverId.message}</p>
                )}
              </div>

              {/* Live Weight Utilization Panel */}
              {selectedVehicle && (
                <div className={cn(
                  'rounded-lg border p-4 space-y-3',
                  isCapacityExceeded 
                    ? 'border-rose-500/30 bg-rose-500/5 text-rose-950 dark:text-rose-200' 
                    : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-950 dark:text-emerald-200'
                )}>
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Scale className="h-4 w-4" />
                    <span>Weight Allocation Summary</span>
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between">
                      <span>Inputted Cargo Weight:</span>
                      <span className="font-semibold">{cargoWeightValue.toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Vehicle Capacity:</span>
                      <span className="font-semibold">{selectedVehicle.maxLoadCapacity.toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1 mt-1 font-medium">
                      <span>Cargo Weight Utilization:</span>
                      <span className={cn('font-bold', isCapacityExceeded ? 'text-rose-600 dark:text-rose-400' : '')}>
                        {weightUtilization}%
                      </span>
                    </div>
                  </div>

                  {isCapacityExceeded && (
                    <div className="flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400 font-medium border-t border-rose-500/20 pt-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>Warning: Selected payload exceeds vehicle capacity. Dispatch is locked until load weight is reduced.</span>
                    </div>
                  )}
                </div>
              )}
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
            <Button type="submit" disabled={isSubmitting || isCapacityExceeded}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Dispatch Trip
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
