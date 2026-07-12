'use client';

import {  useState, useEffect } from 'react';
import { useDriverStore } from '@/store/driver.store';
import { PageHeader, DataTable, EmptyState, StatusBadge } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, Edit, Trash, FileText, AlertTriangle } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { Driver } from '@/types/database.types';
import { DriverFormSheet } from '@/features/drivers/components/driver-form-sheet';
import { SafetyScoreBadge } from '@/features/drivers/components/safety-score-badge';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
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
import { isBefore, addDays } from 'date-fns';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export default function DriversPage() {
  const { drivers, isLoading, fetchDrivers } = useDriverStore();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const handleEdit = (driver: Driver) => {
    setSelectedDriver(driver);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedDriver(null);
    setIsFormOpen(true);
  };

  const columns: ColumnDef<Driver>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => <div className="font-medium">{row.getValue('name')}</div>,
    },
    {
      accessorKey: 'licenseNumber',
      header: 'License #',
    },
    {
      accessorKey: 'licenseCategory',
      header: 'Category',
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'licenseExpiryDate',
      header: 'License Expiry',
      cell: ({ row }) => {
        const expiryDate = new Date(row.getValue('licenseExpiryDate'));
        const isExpiringSoon = isBefore(expiryDate, addDays(new Date(), 30));
        
        return (
          <div className="flex items-center gap-2">
            <span>{expiryDate.toLocaleDateString()}</span>
            {isExpiringSoon && (
              <Tooltip>
                <TooltipTrigger>
                  <AlertTriangle className="size-4 text-destructive" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>License expiring within 30 days!</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'contactNumber',
      header: 'Contact',
    },
    {
      accessorKey: 'safetyScore',
      header: 'Safety Score',
      cell: ({ row }) => <SafetyScoreBadge score={row.getValue('safetyScore')} />,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const driver = row.original;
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
                <Link href={`/drivers/\${driver.id}`}>
                  <FileText className="mr-2 size-4" /> View details
                </Link>
              </DropdownMenuItem>
              {can('update', 'drivers') && (
                <DropdownMenuItem onClick={() => handleEdit(driver)}>
                  <Edit className="mr-2 size-4" /> Edit driver
                </DropdownMenuItem>
              )}
              {can('delete', 'drivers') && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive">
                    <Trash className="mr-2 size-4" /> Delete driver
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (!can('view', 'drivers')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view drivers."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Drivers"
        description="Manage your fleet drivers and their licenses."
        actions={
          can('create', 'drivers') ? (
            <Button onClick={handleCreate}>
              <Plus className="mr-2 size-4" /> Add Driver
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={drivers}
        searchKey="name"
        filters={[
          {
            column: 'status',
            title: 'Status',
            options: [
              { label: 'Available', value: 'Available' },
              { label: 'On Trip', value: 'On Trip' },
              { label: 'Off Duty', value: 'Off Duty' },
              { label: 'Suspended', value: 'Suspended' },
            ],
          },
          {
            column: 'licenseCategory',
            title: 'License',
            options: [
              { label: 'Class A', value: 'Class A' },
              { label: 'Class B', value: 'Class B' },
              { label: 'Class C', value: 'Class C' },
            ],
          },
        ]}
      />

      <DriverFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        driver={selectedDriver}
      />
    </div>
  );
}
