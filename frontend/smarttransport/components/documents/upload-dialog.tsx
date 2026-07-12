'use client';

import { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Vehicle, Document } from '@/types';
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
import { Loader2, Check, ChevronsUpDown, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseISO, isBefore, addDays } from 'date-fns';

const uploadSchema = z.object({
  title: z.string().min(2, 'Document title is required'),
  type: z.enum(['License', 'Permit', 'Insurance', 'Tax']),
  vehicleId: z.string().min(1, 'Please select a vehicle'),
  expiryDate: z.string().min(4, 'Please select an expiry date'),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

interface UploadDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Document, 'id' | 'status' | 'entityType'> & { status: Document['status'] }) => Promise<void>;
  vehicles: Vehicle[];
}

export function UploadDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  vehicles,
}: UploadDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema) as any,
    defaultValues: {
      title: '',
      type: 'Permit',
      vehicleId: '',
      expiryDate: '',
    },
  });

  const typeValue = watch('type');
  const vehicleIdValue = watch('vehicleId');

  // Suggest only active vehicles
  const activeVehicles = useMemo(() => {
    return vehicles.filter((v) => v.status !== 'Retired');
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === vehicleIdValue);
  }, [vehicles, vehicleIdValue]);

  useEffect(() => {
    if (isOpen) {
      reset({
        title: '',
        type: 'Permit',
        vehicleId: '',
        expiryDate: '',
      });
    }
  }, [isOpen, reset]);

  const handleFormSubmit = async (data: UploadFormValues) => {
    setIsSubmitting(true);
    try {
      // Calculate status programmatically based on inputted expiry date
      const expiry = parseISO(data.expiryDate);
      const today = new Date();
      let status: Document['status'] = 'Valid';
      if (isBefore(expiry, today)) {
        status = 'Expired';
      } else if (isBefore(expiry, addDays(today, 30))) {
        status = 'Expiring Soon';
      }

      await onSubmit({
        title: data.title,
        type: data.type,
        entityId: data.vehicleId,
        expiryDate: data.expiryDate,
        status,
      });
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
          <DialogTitle>Upload Fleet Document</DialogTitle>
          <DialogDescription>
            Register national road permits, vehicle registrations, tax certificates, or insurance covers.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="title">Document Title</Label>
            <Input id="title" placeholder="e.g. National Goods Carrier Permit" {...register('title')} />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Document Type</Label>
              <Select
                value={typeValue}
                onValueChange={(val) =>
                  setValue('type', val as any, { shouldValidate: true })
                }
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Permit">Permit</SelectItem>
                  <SelectItem value="Insurance">Insurance</SelectItem>
                  <SelectItem value="Tax">Road Tax</SelectItem>
                  <SelectItem value="License">License</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-xs text-destructive">{errors.type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiration Date</Label>
              <Input id="expiryDate" type="date" {...register('expiryDate')} />
              {errors.expiryDate && (
                <p className="text-xs text-destructive">{errors.expiryDate.message}</p>
              )}
            </div>
          </div>

          {/* Vehicle Combobox Selection */}
          <div className="space-y-2">
            <Label>Link Related Vehicle</Label>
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
                  : 'Search active vehicles...'}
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

          <div className="border border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center space-y-2 bg-muted/20">
            <UploadCloud className="h-8 w-8 text-muted-foreground/60" />
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Click to upload files</span> or drag and drop
              <p className="text-[10px] text-muted-foreground/75 mt-0.5">PDF, PNG, JPG up to 10MB (Mock UI)</p>
            </div>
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
              Register Document
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
