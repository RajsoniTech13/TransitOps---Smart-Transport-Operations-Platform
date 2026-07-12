'use client';

import {  useState, useEffect } from 'react';
import { useTripStore } from '@/store/trip.store';
import { PageHeader, DataTable, EmptyState, StatusBadge, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, CheckCircle, XCircle, FileText, Send } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { Trip } from '@/types/database.types';
import type { TripWithRelations } from '@/features/trips/services/trip.service';
import { TripDispatchForm } from '@/features/trips/components/trip-dispatch-form';
import { TripCompleteDialog } from '@/features/trips/components/trip-complete-dialog';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { formatCurrency } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

export default function TripsPage() {
  const { trips, fetchTrips, cancelTrip } = useTripStore();
  const { can } = usePermissions();
  
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<TripWithRelations | null>(null);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleDispatch = () => {
    setIsDispatchOpen(true);
  };

  const handleComplete = (trip: TripWithRelations) => {
    setSelectedTrip(trip);
    setIsCompleteOpen(true);
  };

  const handleCancel = (trip: TripWithRelations) => {
    setSelectedTrip(trip);
    setIsCancelOpen(true);
  };

  const executeCancel = async () => {
    if (selectedTrip) {
      await cancelTrip(selectedTrip.id);
    }
  };

  const columns: ColumnDef<TripWithRelations>[] = [
    {
      accessorKey: 'id',
      header: 'Trip ID',
      cell: ({ row }) => <div className="font-mono text-xs">TRP-{row.getValue('id')}</div>,
    },
    {
      id: 'route',
      header: 'Route',
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.source} &rarr; {row.original.destination}
        </div>
      ),
    },
    {
      id: 'vehicle',
      header: 'Vehicle',
      cell: ({ row }) => <div>{row.original.vehicle?.registrationNumber || '—'}</div>,
    },
    {
      id: 'driver',
      header: 'Driver',
      cell: ({ row }) => <div>{row.original.driver?.name || '—'}</div>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: 'revenue',
      header: 'Revenue',
      cell: ({ row }) => <div>{formatCurrency(row.getValue('revenue'))}</div>,
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ row }) => <div>{new Date(row.getValue('createdAt')).toLocaleDateString()}</div>,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const trip = row.original;
        const isDispatched = trip.status === 'Dispatched';
        const isCompleted = trip.status === 'Completed';
        const isCancelled = trip.status === 'Cancelled';

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href={`/trips/\${trip.id}`}>
                  <FileText className="mr-2 size-4" /> View details
                </Link>
              </DropdownMenuItem>
              
              {isDispatched && can('update', 'trips') && (
                <DropdownMenuItem onClick={() => handleComplete(trip)}>
                  <CheckCircle className="mr-2 size-4 text-success" /> Complete trip
                </DropdownMenuItem>
              )}
              
              {!isCompleted && !isCancelled && can('delete', 'trips') && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive"
                    onClick={() => handleCancel(trip)}
                  >
                    <XCircle className="mr-2 size-4" /> Cancel trip
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (!can('view', 'trips')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view trips."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Trips & Dispatch"
        description="Manage active dispatch routes and trip history."
        actions={
          can('dispatch', 'trips') ? (
            <Button onClick={handleDispatch}>
              <Send className="mr-2 size-4" /> Dispatch Trip
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={trips}
        searchKey="route"
        filters={[
          {
            column: 'status',
            title: 'Status',
            options: [
              { label: 'Draft', value: 'Draft' },
              { label: 'Dispatched', value: 'Dispatched' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Cancelled', value: 'Cancelled' },
            ],
          },
        ]}
      />

      <TripDispatchForm 
        isOpen={isDispatchOpen}
        onOpenChange={setIsDispatchOpen}
      />

      <TripCompleteDialog
        isOpen={isCompleteOpen}
        onOpenChange={setIsCompleteOpen}
        trip={selectedTrip}
      />

      <ConfirmDialog
        isOpen={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        title="Cancel Trip"
        description="Are you sure you want to cancel this trip? The assigned vehicle and driver will be released. This action cannot be undone."
        confirmText="Yes, Cancel Trip"
        onConfirm={executeCancel}
        variant="destructive"
      />
    </div>
  );
}
