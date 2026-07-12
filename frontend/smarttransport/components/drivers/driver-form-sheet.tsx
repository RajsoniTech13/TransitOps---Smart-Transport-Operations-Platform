'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Driver } from '@/types';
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

const driverSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  licenseNumber: z.string().min(6, 'License number is required'),
  licenseExpiryDate: z.string().min(4, 'License expiry date is required'),
  phone: z.string().min(8, 'Phone number is required'),
  email: z.string().email('Invalid email address'),
  safetyScore: z.coerce.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100'),
  status: z.enum(['Available', 'Active', 'Suspended']),
});

type DriverFormValues = z.infer<typeof driverSchema>;

interface DriverFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DriverFormValues) => Promise<void>;
  initialData?: Driver | null;
}

export function DriverFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
  initialData,
}: DriverFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema) as any,
    defaultValues: {
      name: '',
      licenseNumber: '',
      licenseExpiryDate: '',
      phone: '',
      email: '',
      safetyScore: 90,
      status: 'Available',
    },
  });

  const statusValue = watch('status');

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        licenseNumber: initialData.licenseNumber,
        licenseExpiryDate: initialData.licenseExpiryDate,
        phone: initialData.phone,
        email: initialData.email,
        safetyScore: initialData.safetyScore,
        status: initialData.status,
      });
    } else {
      reset({
        name: '',
        licenseNumber: '',
        licenseExpiryDate: '',
        phone: '',
        email: '',
        safetyScore: 90,
        status: 'Available',
      });
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = async (data: DriverFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
    } catch (error) {
      // Error handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>{initialData ? 'Edit Driver' : 'Add Driver'}</SheetTitle>
            <SheetDescription>
              {initialData
                ? 'Update driver credentials and safety scores. Click save when done.'
                : 'Create a new driver record in the operations database.'}
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 px-6 py-2">
            <div className="space-y-4 pb-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Ramesh Kumar"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="ramesh@transitops.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" placeholder="e.g. +91 98765 43210" {...register('phone')} />
                  {errors.phone && (
                    <p className="text-xs text-destructive">{errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="safetyScore">Safety Score (0-100)</Label>
                  <Input id="safetyScore" type="number" {...register('safetyScore')} />
                  {errors.safetyScore && (
                    <p className="text-xs text-destructive">{errors.safetyScore.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="licenseNumber">License Number</Label>
                  <Input id="licenseNumber" placeholder="DL-1234567890123" {...register('licenseNumber')} />
                  {errors.licenseNumber && (
                    <p className="text-xs text-destructive">{errors.licenseNumber.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="licenseExpiryDate">License Expiry Date</Label>
                  <Input id="licenseExpiryDate" type="date" {...register('licenseExpiryDate')} />
                  {errors.licenseExpiryDate && (
                    <p className="text-xs text-destructive">{errors.licenseExpiryDate.message}</p>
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
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Suspended">Suspended</SelectItem>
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
              {initialData ? 'Save Changes' : 'Add Driver'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
