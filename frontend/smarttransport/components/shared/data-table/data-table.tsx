'use client';

// ==============================================
// TransitOps — DataTable: Main Component
// ==============================================
// Reusable data table powered by TanStack Table.
// Wraps the shadcn Table with toolbar, pagination, loading, and empty states.

import { useState, useMemo, type ReactNode } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { DataTablePagination } from './data-table-pagination';
import { DataTableViewOptions } from './data-table-view-options';
import { DataTableFacetedFilter } from './data-table-faceted-filter';
import { EmptyState } from '@/components/shared/empty-state';
import { TableSkeleton } from '@/components/shared/loading-states';
import { Search, type LucideIcon } from 'lucide-react';
import { DEFAULT_PAGE_SIZE } from '@/constants/app';

// ─── Filter Configuration ────────────────────
interface FilterConfig {
  /** Column ID to filter */
  columnId?: string;
  column?: string;
  /** Display label */
  title: string;
  /** Available filter values */
  options: readonly string[] | { label: string; value: string }[];
}

// ─── Empty State Configuration ───────────────
interface EmptyStateConfig {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

// ─── Component Props ─────────────────────────
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Show loading skeleton */
  isLoading?: boolean;
  /** Column ID used for the search input filter */
  searchKey?: string;
  /** Placeholder text for the search input */
  searchPlaceholder?: string;
  /** Faceted filter configurations */
  filters?: FilterConfig[];
  /** Empty state configuration */
  emptyState?: EmptyStateConfig;
  /** Additional toolbar content (rendered between filters and view options) */
  toolbarContent?: ReactNode;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  searchKey,
  searchPlaceholder = 'Search...',
  filters = [],
  emptyState,
  toolbarContent,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      pagination: { pageSize: DEFAULT_PAGE_SIZE },
    },
    filterFns: {
      arrIncludesSome: (row, columnId, filterValue: string[]) => {
        const value = row.getValue(columnId) as string;
        return filterValue.includes(value);
      },
    },
  });

  // Determine if any filters are active
  const isFiltered = useMemo(
    () => columnFilters.length > 0,
    [columnFilters],
  );

  if (isLoading) {
    return <TableSkeleton columns={columns.length} />;
  }

  return (
    <div className="space-y-4">
      {/* ─── Toolbar ─────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        {searchKey && (
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={
                (table.getColumn(searchKey)?.getFilterValue() as string) ?? ''
              }
              onChange={(event) =>
                table.getColumn(searchKey)?.setFilterValue(event.target.value)
              }
              className="h-8 pl-8 text-sm"
              aria-label={searchPlaceholder}
            />
          </div>
        )}

        {filters.map((filter) => {
          const colId = filter.columnId || filter.column;
          if (!colId) return null;
          const column = table.getColumn(colId);
          if (!column) return null;
          return (
            <DataTableFacetedFilter
              key={colId}
              column={column}
              title={filter.title}
              options={filter.options}
            />
          );
        })}

        {toolbarContent}

        <DataTableViewOptions table={table} />
      </div>

      {/* ─── Table ───────────────────────── */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-48"
                >
                  {emptyState ? (
                    <EmptyState
                      icon={emptyState.icon}
                      title={
                        isFiltered
                          ? 'No results found'
                          : emptyState.title
                      }
                      description={
                        isFiltered
                          ? 'Try adjusting your search or filter to find what you\'re looking for.'
                          : emptyState.description
                      }
                      action={isFiltered ? undefined : emptyState.action}
                      compact
                    />
                  ) : (
                    <EmptyState
                      title="No results"
                      description="No data to display."
                      compact
                    />
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ─── Pagination ──────────────────── */}
      <DataTablePagination table={table} />
    </div>
  );
}
