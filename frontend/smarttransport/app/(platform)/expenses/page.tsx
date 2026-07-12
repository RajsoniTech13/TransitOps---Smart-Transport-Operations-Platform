'use client';

import {  useEffect, useState } from 'react';
import { useExpenseStore } from '@/store/expense.store';
import { PageHeader, DataTable, EmptyState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, Receipt } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { ExpenseWithVehicle } from '@/features/expenses/services/expense.service';
import { ExpenseFormSheet } from '@/features/expenses/components/expense-form-sheet';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { formatCurrency } from '@/lib/utils';
<<<<<<< HEAD
=======
import { formatDate } from '@/lib/date';
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
import { Badge } from '@/components/ui/badge';

export default function ExpensesPage() {
  const { expenses, fetchExpenses } = useExpenseStore();
  const { can } = usePermissions();
  
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const columns: ColumnDef<ExpenseWithVehicle>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => <div className="font-mono text-xs">EXP-{row.getValue('id')}</div>,
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => <Badge variant="secondary">{row.getValue('category')}</Badge>,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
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
      cell: ({ row }) => <div className="max-w-[250px] truncate">{row.getValue('description')}</div>,
    },
    {
<<<<<<< HEAD
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => <div className="font-medium">{formatCurrency(row.getValue('amount'))}</div>,
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => <div>{new Date(row.getValue('date')).toLocaleDateString()}</div>,
=======
      accessorKey: 'cost',
      header: 'Amount',
      cell: ({ row }) => <div className="font-medium">{formatCurrency(row.getValue('cost'))}</div>,
    },
    {
      accessorKey: 'loggedDate',
      header: 'Date',
      cell: ({ row }) => <div>{formatDate(row.getValue('loggedDate'))}</div>,
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
    },
  ];

  if (!can('view', 'expenses')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view expenses."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Expenses"
        description="Track operational and miscellaneous expenses."
        actions={
          can('create', 'expenses') ? (
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="mr-2 size-4" /> Log Expense
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={expenses}
        searchKey="description"
        filters={[
          {
            column: 'category',
            title: 'Category',
            options: [
              { label: 'Tolls', value: 'Tolls' },
              { label: 'Parking', value: 'Parking' },
              { label: 'Fines', value: 'Fines' },
              { label: 'Supplies', value: 'Supplies' },
              { label: 'Other', value: 'Other' },
            ],
          },
        ]}
      />

      <ExpenseFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
      />
    </div>
  );
}
