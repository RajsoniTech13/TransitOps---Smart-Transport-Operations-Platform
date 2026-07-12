'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { FuelLog, Expense, Vehicle } from '@/types';
import { getFuelColumns } from '@/components/expenses/fuel-columns';
import { getExpenseColumns } from '@/components/expenses/expense-columns';
import { FuelFormSheet } from '@/components/expenses/fuel-form-sheet';
import { ExpenseFormSheet } from '@/components/expenses/expense-form-sheet';
import { DataTable as FuelDataTable } from '@/components/vehicles/data-table'; // We can reuse the DataTable wrapper
import { DataTable as ExpenseDataTable } from '@/components/maintenance/data-table'; // Reuse the text-search DataTable wrapper
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Loader2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

export default function ExpensesPage() {
  const { user } = useAuthStore();
  
  // Data States
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Forms State
  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);

  // RBAC: Restricted from Driver
  const hasAccess = user?.role !== 'Driver';

  const loadData = async () => {
    if (!hasAccess) return;
    setIsLoading(true);
    try {
      const [fuelData, expensesData, vehiclesData] = await Promise.all([
        apiService.getFuelLogs(),
        apiService.getExpenses(),
        apiService.getVehicles(),
      ]);
      setFuelLogs(fuelData);
      setExpenses(expensesData);
      setVehicles(vehiclesData);
    } catch (err) {
      toast.error('Failed to load financial records', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [hasAccess]);

  const handleCreateFuelLog = async (data: Omit<FuelLog, 'id'>) => {
    try {
      await apiService.createFuelLog(data);
      toast.success('Fuel Logged Successfully', {
        description: 'Fuel logs added and vehicle mileages recalculated.',
      });
      loadData();
    } catch (err) {
      toast.error('Logging Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const handleCreateExpense = async (data: Omit<Expense, 'id'>) => {
    try {
      await apiService.createExpense(data);
      toast.success('Expense Logged Successfully', {
        description: 'Operational invoice logged and mapped to financial ledgers.',
      });
      loadData();
    } catch (err) {
      toast.error('Logging Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const fuelColumns = useMemo(() => getFuelColumns(vehicles), [vehicles]);
  const expenseColumns = useMemo(() => getExpenseColumns(), []);

  if (!hasAccess) {
    return (
      <div className="flex h-[calc(100vh-12rem)] w-full items-center justify-center">
        <EmptyState
          icon={ShieldAlert}
          title="Access Restricted"
          description={`Your role (${user?.role}) does not have permission to view Financial Logs.`}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Financial Ledger</h1>
          <p className="text-sm text-muted-foreground font-normal">
            Audit fuel bills, toll charges, road taxes, and direct transport invoices.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Tabs defaultValue="fuel" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="fuel">Fuel Consumption Logs</TabsTrigger>
              <TabsTrigger value="expenses">Other Operational Expenses</TabsTrigger>
            </TabsList>

            <TabsContent value="fuel" className="mt-0">
              <Button onClick={() => setIsFuelOpen(true)} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Log Fuel Entry
              </Button>
            </TabsContent>

            <TabsContent value="expenses" className="mt-0">
              <Button onClick={() => setIsExpenseOpen(true)} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Log Expense Entry
              </Button>
            </TabsContent>
          </div>

          <TabsContent value="fuel" className="border-none p-0 mt-0">
            <FuelDataTable
              columns={fuelColumns}
              data={fuelLogs}
              searchPlaceholder="Filter fuel entries by vehicle registration plate..."
            />
          </TabsContent>

          <TabsContent value="expenses" className="border-none p-0 mt-0">
            <ExpenseDataTable
              columns={expenseColumns}
              data={expenses}
              searchPlaceholder="Filter expense entries by description details..."
              searchKey="description"
            />
          </TabsContent>
        </Tabs>
      )}

      {/* Fuel form sheet */}
      <FuelFormSheet
        isOpen={isFuelOpen}
        onOpenChange={setIsFuelOpen}
        onSubmit={handleCreateFuelLog}
        vehicles={vehicles}
      />

      {/* Expense form sheet */}
      <ExpenseFormSheet
        isOpen={isExpenseOpen}
        onOpenChange={setIsExpenseOpen}
        onSubmit={handleCreateExpense}
      />
    </div>
  );
}
