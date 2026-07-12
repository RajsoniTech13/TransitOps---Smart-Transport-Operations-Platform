'use client';

import { useEffect, useState, useMemo } from 'react';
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
import { Loader2, Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const fuelSchema = z.object({
  vehicleId: z.string().min(1, 'Please select a vehicle'),
  volume: z.coerce.number().min(1, 'Volume must be greater than 0 L'),
  cost: z.coerce.number().min(1, 'Cost must be greater than 0'),
  odometer: z.coerce.number().min(0, 'Odometer cannot be negative'),
  loggedDate: z.string().min(4, 'Please select a refuel date'),
});

type FuelFormValues = z.infer<typeof fuelSchema>;

interface FuelFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FuelFormValues) => Promise<void>;
  vehicles: Vehicle[];
}

export function FuelFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
  vehicles,
}: FuelFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FuelFormValues>({
    resolver: zodResolver(fuelSchema) as any,
    defaultValues: {
      vehicleId: '',
      volume: 0,
      cost: 0,
      odometer: 0,
      loggedDate: new Date().toISOString().split('T')[0],
    },
  });

  const vehicleIdValue = watch('vehicleId');

  // Filter out retired vehicles for refueling
  const activeVehicles = useMemo(() => {
    return vehicles.filter((v) => v.status !== 'Retired');
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === vehicleIdValue);
  }, [vehicles, vehicleIdValue]);

  useEffect(() => {
    if (isOpen) {
      reset({
        vehicleId: '',
        volume: 0,
        cost: 0,
        odometer: selectedVehicle?.odometer || 0,
        loggedDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [isOpen, reset]);

  // Sync suggest odometer reading if vehicle is selected
  useEffect(() => {
    if (selectedVehicle) {
      setValue('odometer', selectedVehicle.odometer);
    }
  }, [selectedVehicle, setValue]);

  const handleFormSubmit = async (data: FuelFormValues) => {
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
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>Log Fuel Consumption</SheetTitle>
            <SheetDescription>
              Record gas liters, fuel invoice cost, and odometer reading for fuel efficiency audit.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 px-6 py-2">
            <div className="space-y-4 pb-6">
              {/* Vehicle Combobox Selection */}
              <div className="space-y-2">
                <Label>Vehicle</Label>
                <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={popoverOpen}
                        className={cn(
                          'w-full justify-between font-normal h-9',
                          !vehicleIdValue && 'text-muted-foreground'
                        )}
                      />
                    }
                  >
                    {selectedVehicle
                      ? `${selectedVehicle.registrationNumber} - ${selectedVehicle.vehicleName}`
                      : 'Select vehicle...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </PopoverTrigger>
                  <PopoverContent className="w-[380px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search active vehicles..." />
                      <CommandList>
                        <CommandEmpty>No active vehicles found.</CommandEmpty>
                        <CommandGroup>
                          {activeVehicles.map((v) => (
                            <CommandItem
                              key={v.id}
                              value={v.registrationNumber}
                              onSelect={() => {
                                setValue('vehicleId', v.id, { shouldValidate: true });
                                setPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  vehicleIdValue === v.id ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-1 items-center justify-between text-sm">
                                <span className="font-medium">{v.registrationNumber}</span>
                                <span className="text-muted-foreground truncate max-w-[150px]">{v.vehicleName}</span>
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

              {selectedVehicle && (
                <div className="rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground flex justify-between">
                  <span>Current Vehicle Odometer:</span>
                  <span className="font-semibold text-foreground">{selectedVehicle.odometer.toLocaleString()} km</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="volume">Fuel Volume (Liters)</Label>
                  <Input
                    id="volume"
                    type="number"
                    placeholder="e.g. 100"
                    {...register('volume')}
                  />
                  {errors.volume && (
                    <p className="text-xs text-destructive">{errors.volume.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Refuel Cost (₹)</Label>
                  <Input
                    id="cost"
                    type="number"
                    placeholder="e.g. 9500"
                    {...register('cost')}
                  />
                  {errors.cost && (
                    <p className="text-xs text-destructive">{errors.cost.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="odometer">Odometer (km)</Label>
                  <Input
                    id="odometer"
                    type="number"
                    placeholder="e.g. 125900"
                    {...register('odometer')}
                  />
                  {errors.odometer && (
                    <p className="text-xs text-destructive">{errors.odometer.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loggedDate">Date Logged</Label>
                  <Input id="loggedDate" type="date" {...register('loggedDate')} />
                  {errors.loggedDate && (
                    <p className="text-xs text-destructive">{errors.loggedDate.message}</p>
                  )}
                </div>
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
              Log Fuel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
