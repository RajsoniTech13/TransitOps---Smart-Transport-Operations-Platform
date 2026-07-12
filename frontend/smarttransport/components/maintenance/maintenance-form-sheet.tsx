'use client';

import { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { MaintenanceLog, Vehicle } from '@/types';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

const maintenanceSchema = z.object({
  vehicleId: z.string().min(1, 'Please select a vehicle'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  cost: z.coerce.number().min(0, 'Cost cannot be negative'),
  loggedDate: z.string().min(4, 'Please select a date'),
  status: z.enum(['Scheduled', 'In Progress', 'Completed']),
  type: z.enum(['Preventative', 'Repair']),
});

type MaintenanceFormValues = z.infer<typeof maintenanceSchema>;

interface MaintenanceFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MaintenanceFormValues) => Promise<void>;
  initialData?: MaintenanceLog | null;
  vehicles: Vehicle[];
}

export function MaintenanceFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
  initialData,
  vehicles,
}: MaintenanceFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema) as any,
    defaultValues: {
      vehicleId: '',
      description: '',
      cost: 0,
      loggedDate: new Date().toISOString().split('T')[0],
      status: 'Scheduled',
      type: 'Preventative',
    },
  });

  const vehicleIdValue = watch('vehicleId');
  const statusValue = watch('status');
  const typeValue = watch('type');

  // Filter out Retired vehicles
  const activeVehicles = useMemo(() => {
    return vehicles.filter((v) => v.status !== 'Retired');
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === vehicleIdValue);
  }, [vehicles, vehicleIdValue]);

  useEffect(() => {
    if (initialData) {
      reset({
        vehicleId: initialData.vehicleId,
        description: initialData.description,
        cost: initialData.cost,
        loggedDate: initialData.loggedDate ? initialData.loggedDate.split('T')[0] : '',
        status: initialData.status,
        type: initialData.type,
      });
    } else {
      reset({
        vehicleId: '',
        description: '',
        cost: 0,
        loggedDate: new Date().toISOString().split('T')[0],
        status: 'Scheduled',
        type: 'Preventative',
      });
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = async (data: MaintenanceFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
    } catch (error) {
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
            <SheetTitle>{initialData ? 'Update Maintenance Log' : 'Log Maintenance Event'}</SheetTitle>
            <SheetDescription>
              Record vehicle service intervals, mechanical breakdowns, or preventative tune-ups.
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Service Type</Label>
                  <Select
                    value={typeValue}
                    onValueChange={(val) =>
                      setValue('type', val as any, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Preventative">Preventative</SelectItem>
                      <SelectItem value="Repair">Repair</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-xs text-destructive">{errors.type.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={statusValue}
                    onValueChange={(val) =>
                      setValue('status', val as any, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Scheduled">Scheduled</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.status && (
                    <p className="text-xs text-destructive">{errors.status.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost">Service Cost (₹)</Label>
                  <Input
                    id="cost"
                    type="number"
                    placeholder="e.g. 5000"
                    {...register('cost')}
                  />
                  {errors.cost && (
                    <p className="text-xs text-destructive">{errors.cost.message}</p>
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

              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea
                  id="description"
                  placeholder="Summarize parts replaced, issues identified, or mechanics feedback..."
                  rows={3}
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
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
              {initialData ? 'Save Changes' : 'Log Maintenance'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
