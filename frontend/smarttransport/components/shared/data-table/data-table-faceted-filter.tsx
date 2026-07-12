'use client';

// ==============================================
// TransitOps — DataTable: Faceted Filter
// ==============================================
// Column filter dropdown with checkmark multi-select.
// Used for status, type, region, etc.

import { useCallback, useMemo } from 'react';
import type { Column } from '@tanstack/react-table';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Check, PlusCircle, X } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
}

interface DataTableFacetedFilterProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  options: readonly string[] | FilterOption[];
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const filterValue = column.getFilterValue() as string[] | undefined;
  const selectedValues = useMemo(
    () => new Set(filterValue ?? []),
    [filterValue],
  );

  const normalizedOptions: FilterOption[] = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { label: opt, value: opt } : opt,
      ),
    [options],
  );

  const toggleValue = useCallback(
    (value: string) => {
      const next = new Set(selectedValues);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      const arr = Array.from(next);
      column.setFilterValue(arr.length > 0 ? arr : undefined);
    },
    [selectedValues, column],
  );

  const clearFilter = useCallback(() => {
    column.setFilterValue(undefined);
  }, [column]);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm" className="h-8 border-dashed">
            <PlusCircle className="size-3.5" />
            {title}
            {selectedValues.size > 0 && (
              <>
                <Separator orientation="vertical" className="mx-1 h-4" />
                <Badge
                  variant="secondary"
                  className="rounded-md px-1.5 text-xs"
                >
                  {selectedValues.size}
                </Badge>
              </>
            )}
          </Button>
        }
      />
      <PopoverContent className="w-52 p-2" align="start">
        <div className="space-y-1">
          {normalizedOptions.map((option) => {
            const isSelected = selectedValues.has(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleValue(option.value)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  isSelected && 'font-medium',
                )}
              >
                <div
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded border',
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-muted-foreground/30',
                  )}
                >
                  {isSelected && <Check className="size-3" />}
                </div>
                <span className="flex-1 text-left">{option.label}</span>
              </button>
            );
          })}
        </div>
        {selectedValues.size > 0 && (
          <>
            <Separator className="my-2" />
            <button
              type="button"
              onClick={clearFilter}
              className="flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
              Clear filter
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
