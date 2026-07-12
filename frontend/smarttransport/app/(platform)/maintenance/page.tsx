'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { MaintenanceLog, Vehicle } from '@/types';
import { DataTable } from '@/components/maintenance/data-table';
import { getColumns } from '@/components/maintenance/columns';
import { MaintenanceFormSheet } from '@/components/maintenance/maintenance-form-sheet';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function MaintenancePage() {
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form sheet state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeLog, setActiveLog] = useState<MaintenanceLog | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [logsData, vehiclesData] = await Promise.all([
        apiService.getMaintenanceLogs(),
        apiService.getVehicles(),
      ]);
      setLogs(logsData);
      setVehicles(vehiclesData);
    } catch (err) {
      toast.error('Failed to load operational logs', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateOrUpdate = async (data: Omit<MaintenanceLog, 'id'>) => {
    try {
      if (activeLog) {
        // Enforce vehicle status update rule on editing completion
        await apiService.updateMaintenanceLog(activeLog.id, data);
        toast.success('Maintenance Record Saved', {
          description: 'Log has been updated and vehicle statuses have been updated.',
        });
      } else {
        // Enforce vehicle status update rule on creation
        await apiService.createMaintenanceLog(data);
        toast.success('Maintenance Record Created', {
          description: 'Log logged successfully, vehicle state moved to In Shop.',
        });
      }
      loadData();
    } catch (err) {
      toast.error('Logging Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const columns = useMemo(() => {
    return getColumns(
      vehicles,
      (log) => {
        setActiveLog(log);
        setIsFormOpen(true);
      },
      user?.role || 'Driver'
    );
  }, [vehicles, user]);

  const isDriver = user?.role === 'Driver';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Maintenance Workflow</h1>
          <p className="text-sm text-muted-foreground font-normal">
            Track preventative maintenance checkups and vehicle breakdowns.
          </p>
        </div>
        {!isDriver && (
          <Button
            onClick={() => {
              setActiveLog(null);
              setIsFormOpen(true);
            }}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Log Maintenance
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={logs}
          searchPlaceholder="Search maintenance descriptions..."
        />
      )}

      {/* Form Sheet Trigger */}
      <MaintenanceFormSheet
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdate}
        initialData={activeLog}
        vehicles={vehicles}
      />
    </div>
  );
}
