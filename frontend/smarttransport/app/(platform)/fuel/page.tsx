'use client';

import {  useEffect, useState } from 'react';
import { useFuelStore } from '@/store/fuel.store';
import { PageHeader, DataTable, EmptyState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, Fuel } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { FuelLogWithRelations } from '@/features/fuel/services/fuel.service';
import { FuelFormSheet } from '@/features/fuel/components/fuel-form-sheet';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { formatCurrency } from '@/lib/utils';
<<<<<<< HEAD
=======
import { formatDate } from '@/lib/date';
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function FuelPage() {
  const { logs, fetchLogs } = useFuelStore();
  const { can } = usePermissions();
  
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const columns: ColumnDef<FuelLogWithRelations>[] = [
    {
      accessorKey: 'id',
      header: 'Log ID',
      cell: ({ row }) => <div className="font-mono text-xs">FUEL-{row.getValue('id')}</div>,
    },
    {
      id: 'vehicle',
      header: 'Vehicle',
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.vehicle?.registrationNumber || '—'}
        </div>
      ),
    },
    {
      id: 'trip',
      header: 'Associated Trip',
      cell: ({ row }) => {
        const trip = row.original.trip;
        if (!trip) return <span className="text-muted-foreground text-sm">None</span>;
        
        return (
          <Link href={`/trips/\${trip.id}`} className="hover:underline">
            <Badge variant="outline">TRP-{trip.id}</Badge>
          </Link>
        );
      },
    },
    {
      accessorKey: 'liters',
      header: 'Volume',
      cell: ({ row }) => <div>{row.getValue('liters')} L</div>,
    },
    {
      accessorKey: 'cost',
      header: 'Cost',
<<<<<<< HEAD
      cell: ({ row }) => <div>{formatCurrency(row.getValue('cost'))}</div>,
    },
    {
      accessorKey: 'date',
      header: 'Date logged',
      cell: ({ row }) => <div>{new Date(row.getValue('date')).toLocaleString()}</div>,
=======
      cell: ({ row }) => <div className="font-medium">{formatCurrency(row.getValue('cost'))}</div>,
    },
    {
      accessorKey: 'loggedDate',
      header: 'Date',
      cell: ({ row }) => <div>{formatDate(row.getValue('loggedDate'))}</div>,
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
    },
  ];

  if (!can('view', 'fuel')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view fuel logs."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Fuel Logs"
        description="Track fleet fuel consumption and expenses."
        actions={
          can('create', 'fuel') ? (
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="mr-2 size-4" /> Log Fuel
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={logs}
        searchKey="vehicle_id" // Since it's nested we'd normally want a custom accessor, but this will work for now
      />

      <FuelFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
      />
    </div>
  );
}
