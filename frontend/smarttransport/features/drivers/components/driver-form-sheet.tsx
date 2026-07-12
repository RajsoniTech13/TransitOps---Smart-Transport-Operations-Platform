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

import { driverSchema, type DriverFormData } from '@/features/drivers/schemas/driver.schemas';
import { useDriverStore } from '@/store/driver.store';
import type { Driver } from '@/types/database.types';

interface DriverFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  driver: Driver | null; // null means create mode
}

export function DriverFormSheet({ isOpen, onOpenChange, driver }: DriverFormSheetProps) {
  const { createDriver, updateDriver } = useDriverStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DriverFormData>({
    resolver: zodResolver(driverSchema) as any,
    defaultValues: {
      name: '',
      licenseNumber: '',
      licenseCategory: '',
      licenseExpiryDate: '',
      contactNumber: '',
    },
  });

  const categoryValue = watch('licenseCategory');

  useEffect(() => {
    if (driver) {
      reset({
        name: driver.name,
        licenseNumber: driver.licenseNumber,
        licenseCategory: driver.licenseCategory,
        // Format ISO date for input type="date"
        licenseExpiryDate: new Date(driver.licenseExpiryDate).toISOString().split('T')[0],
        contactNumber: driver.contactNumber,
        userId: driver.userId || undefined,
      });
    } else {
      reset({
        name: '',
        licenseNumber: '',
        licenseCategory: '',
        licenseExpiryDate: '',
        contactNumber: '',
        userId: undefined,
      });
    }
  }, [driver, reset, isOpen]);

  const onSubmit = async (data: DriverFormData) => {
    setIsSubmitting(true);
    try {
      // Convert HTML date string back to ISO
      const submissionData = {
        ...data,
        licenseExpiryDate: new Date(data.licenseExpiryDate).toISOString(),
      };
      
      if (driver) {
        await updateDriver(driver.id, submissionData);
        toast.success('Driver updated successfully');
      } else {
        await createDriver(submissionData);
        toast.success('Driver created successfully');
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
            <SheetTitle>{driver ? 'Edit Driver' : 'Add Driver'}</SheetTitle>
            <SheetDescription>
              {driver ? 'Update details for this driver.' : 'Add a new driver to your team.'}
            </SheetDescription>
          </SheetHeader>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6 pt-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. John Doe"
                  {...register('name')}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                <Input
                  id="contactNumber"
                  placeholder="e.g. +1 555-1234"
                  {...register('contactNumber')}
                  aria-invalid={!!errors.contactNumber}
                />
                {errors.contactNumber && <p className="text-sm text-destructive">{errors.contactNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseNumber">License Number</Label>
                <Input
                  id="licenseNumber"
                  placeholder="e.g. DL-123456"
                  {...register('licenseNumber')}
                  aria-invalid={!!errors.licenseNumber}
                />
                {errors.licenseNumber && <p className="text-sm text-destructive">{errors.licenseNumber.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="licenseCategory">License Category</Label>
                  <Select 
                    value={categoryValue} 
                    onValueChange={(val) => {
                      if (val) setValue('licenseCategory', val, { shouldValidate: true });
                    }}
                  >
                    <SelectTrigger id="licenseCategory" className={errors.licenseCategory ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Class A">Class A (Heavy)</SelectItem>
                      <SelectItem value="Class B">Class B (Medium)</SelectItem>
                      <SelectItem value="Class C">Class C (Light)</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.licenseCategory && <p className="text-sm text-destructive">{errors.licenseCategory.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseExpiryDate">License Expiry</Label>
                  <Input
                    id="licenseExpiryDate"
                    type="date"
                    {...register('licenseExpiryDate')}
                    aria-invalid={!!errors.licenseExpiryDate}
                  />
                  {errors.licenseExpiryDate && <p className="text-sm text-destructive">{errors.licenseExpiryDate.message}</p>}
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
              {driver ? 'Save Changes' : 'Create Driver'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
