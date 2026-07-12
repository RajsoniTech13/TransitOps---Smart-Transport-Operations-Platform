'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const expenseSchema = z.object({
  category: z.enum(['Fuel', 'Toll', 'Maintenance', 'Permit', 'Other']),
  cost: z.coerce.number().min(1, 'Amount must be greater than 0'),
  loggedDate: z.string().min(4, 'Please select a date'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  tripId: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ExpenseFormValues) => Promise<void>;
}

export function ExpenseFormSheet({
  isOpen,
  onOpenChange,
  onSubmit,
}: ExpenseFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: {
      category: 'Toll',
      cost: 0,
      loggedDate: new Date().toISOString().split('T')[0],
      description: '',
      tripId: '',
    },
  });

  const categoryValue = watch('category');

  useEffect(() => {
    if (isOpen) {
      reset({
        category: 'Toll',
        cost: 0,
        loggedDate: new Date().toISOString().split('T')[0],
        description: '',
        tripId: '',
      });
    }
  }, [isOpen, reset]);

  const handleFormSubmit = async (data: ExpenseFormValues) => {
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
            <SheetTitle>Log Other Expense</SheetTitle>
            <SheetDescription>
              Record toll taxes, custom clearance, highway permits, or ad-hoc vehicle repairs.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 px-6 py-2">
            <div className="space-y-4 pb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Expense Category</Label>
                  <Select
                    value={categoryValue}
                    onValueChange={(val) =>
                      setValue('category', val as any, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Toll">Toll Tax</SelectItem>
                      <SelectItem value="Maintenance">Maintenance</SelectItem>
                      <SelectItem value="Permit">Road Permit</SelectItem>
                      <SelectItem value="Other">Other Fees</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-destructive">{errors.category.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Expense Cost (₹)</Label>
                  <Input
                    id="cost"
                    type="number"
                    placeholder="e.g. 1500"
                    {...register('cost')}
                  />
                  {errors.cost && (
                    <p className="text-xs text-destructive">{errors.cost.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tripId">Linked Trip ID (Optional)</Label>
                  <Input id="tripId" placeholder="e.g. trp_1" {...register('tripId')} />
                  {errors.tripId && (
                    <p className="text-xs text-destructive">{errors.tripId.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loggedDate">Date Incurred</Label>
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
                  placeholder="e.g. NH48 Fastag automatic debit or toll gate receipt details..."
                  rows={4}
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
              Log Expense
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
