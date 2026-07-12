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
import { Textarea } from '@/components/ui/textarea';

import { maintenanceSchema, type MaintenanceFormData } from '@/features/maintenance/schemas/maintenance.schemas';
import { useMaintenanceStore } from '@/store/maintenance.store';
import { useVehicleStore } from '@/store/vehicle.store';

interface MaintenanceFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MaintenanceFormSheet({ isOpen, onOpenChange }: MaintenanceFormSheetProps) {
  const { createRecord } = useMaintenanceStore();
  const { vehicles, fetchVehicles } = useVehicleStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchVehicles();
    }
  }, [isOpen, fetchVehicles]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MaintenanceFormData>({
    resolver: zodResolver(maintenanceSchema) as any,
    defaultValues: {
      description: '',
      cost: 0,
    },
  });

  const vehicleIdValue = watch('vehicleId');
  const availableVehicles = vehicles.filter(v => v.status !== 'On Trip');

  const onSubmit = async (data: MaintenanceFormData) => {
    setIsSubmitting(true);
    try {
      await createRecord(data);
      toast.success('Maintenance scheduled successfully');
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
            <SheetTitle>Log Maintenance</SheetTitle>
            <SheetDescription>
              Schedule maintenance for a vehicle. The vehicle will be marked as "In Shop".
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
                    if (val) setValue('vehicleId', parseInt(val, 10), { shouldValidate: true });
                  }}
                >
                  <SelectTrigger className={errors.vehicleId ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableVehicles.map(v => (
                      <SelectItem key={v.id} value={v.id.toString()}>
                        {v.registrationNumber} - {v.vehicleName} ({v.status})
                      </SelectItem>
                    ))}
                    {availableVehicles.length === 0 && (
                      <div className="p-2 text-sm text-muted-foreground text-center">No available vehicles</div>
                    )}
                  </SelectContent>
                </Select>
                {errors.vehicleId && <p className="text-sm text-destructive">{errors.vehicleId.message}</p>}
                <p className="text-xs text-muted-foreground">Vehicles on active trips cannot be scheduled.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="e.g. Oil change and brake inspection"
                  {...register('description')}
                  className="min-h-[100px]"
                />
                {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost">Estimated Cost (₹)</Label>
                <Input
                  id="cost"
                  type="number"
                  {...register('cost')}
                />
                {errors.cost && <p className="text-sm text-destructive">{errors.cost.message}</p>}
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Schedule Maintenance
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
