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

import { expenseSchema, type ExpenseFormData } from '@/features/expenses/schemas/expense.schemas';
import { useExpenseStore } from '@/store/expense.store';
import { useVehicleStore } from '@/store/vehicle.store';

interface ExpenseFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExpenseFormSheet({ isOpen, onOpenChange }: ExpenseFormSheetProps) {
  const { createExpense } = useExpenseStore();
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
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: {
      category: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: '',
    },
  });

  const vehicleIdValue = watch('vehicleId');
  const categoryValue = watch('category');

  const onSubmit = async (data: ExpenseFormData) => {
    setIsSubmitting(true);
    try {
      // Ensure date is full ISO
      const submissionData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      await createExpense(submissionData);
      toast.success('Expense logged successfully');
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
            <SheetTitle>Log Expense</SheetTitle>
            <SheetDescription>
              Record an operational or miscellaneous expense.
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
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={categoryValue} 
                  onValueChange={(val) => {
                    if (val) setValue('category', val, { shouldValidate: true });
                  }}
                >
                  <SelectTrigger className={errors.category ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tolls">Tolls</SelectItem>
                    <SelectItem value="Parking">Parking</SelectItem>
                    <SelectItem value="Fines">Fines / Citations</SelectItem>
                    <SelectItem value="Supplies">Supplies</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    {...register('amount')}
                  />
                  {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    {...register('date')}
                  />
                  {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Additional details..."
                  {...register('description')}
                  className="min-h-[100px]"
                />
                {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Log Expense
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
