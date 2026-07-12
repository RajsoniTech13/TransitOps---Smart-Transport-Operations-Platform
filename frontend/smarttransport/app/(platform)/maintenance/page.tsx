'use client';

import {  useEffect, useState } from 'react';
import { useMaintenanceStore } from '@/store/maintenance.store';
import { PageHeader, DataTable, EmptyState, StatusBadge, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, CheckCircle, Wrench } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { MaintenanceWithVehicle } from '@/features/maintenance/services/maintenance.service';
import { MaintenanceFormSheet } from '@/features/maintenance/components/maintenance-form-sheet';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { formatCurrency } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

export default function MaintenancePage() {
  const { records, fetchRecords, completeRecord } = useMaintenanceStore();
  const { can } = usePermissions();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MaintenanceWithVehicle | null>(null);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleComplete = (record: MaintenanceWithVehicle) => {
    setSelectedRecord(record);
    setIsCompleteOpen(true);
  };

  const executeComplete = async () => {
    if (selectedRecord) {
      await completeRecord(selectedRecord.id);
    }
  };

  const columns: ColumnDef<MaintenanceWithVehicle>[] = [
    {
      accessorKey: 'id',
      header: 'Log ID',
      cell: ({ row }) => <div className="font-mono text-xs">MNT-{row.getValue('id')}</div>,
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
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => <div className="max-w-[300px] truncate">{row.getValue('description')}</div>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: 'cost',
      header: 'Cost',
      cell: ({ row }) => <div>{formatCurrency(row.getValue('cost'))}</div>,
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => <div>{new Date(row.getValue('date')).toLocaleDateString()}</div>,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const record = row.original;
        const isScheduled = record.status === 'Scheduled';

        if (!isScheduled || !can('update', 'vehicles')) return null;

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
              <DropdownMenuItem onClick={() => handleComplete(record)}>
                <CheckCircle className="mr-2 size-4 text-success" /> Mark Completed
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (!can('view', 'vehicles')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view maintenance logs."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Maintenance Logs"
        description="Track vehicle servicing and shop repairs."
        actions={
          can('update', 'vehicles') ? (
            <Button onClick={() => setIsFormOpen(true)}>
              <Wrench className="mr-2 size-4" /> Log Maintenance
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={records}
        searchKey="description"
        filters={[
          {
            column: 'status',
            title: 'Status',
            options: [
              { label: 'Scheduled', value: 'Scheduled' },
              { label: 'Completed', value: 'Completed' },
            ],
          },
        ]}
      />

      <MaintenanceFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
      />

      <ConfirmDialog
        isOpen={isCompleteOpen}
        onOpenChange={setIsCompleteOpen}
        title="Complete Maintenance"
        description={`Are you sure you want to mark this maintenance log as completed? The vehicle (\${selectedRecord?.vehicle?.registrationNumber}) will be marked as Available.`}
        confirmText="Mark Completed"
        onConfirm={executeComplete}
        variant="default"
      />
    </div>
  );
}
