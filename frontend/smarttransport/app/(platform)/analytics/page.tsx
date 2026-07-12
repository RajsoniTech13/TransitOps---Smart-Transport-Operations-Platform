'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import type { Vehicle, Trip, MaintenanceLog, FuelLog } from '@/types';
import { getReportColumns, type VehicleReportMetrics } from '@/components/analytics/columns';
import { DataTable } from '@/components/vehicles/data-table'; // Reuse the text-search DataTable wrapper
import { Button } from '@/components/ui/button';
import { Download, Loader2, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

// Vehicle Acquisition Cost Mapping
const getAcquisitionCost = (type: string): number => {
  switch (type) {
    case 'Heavy Duty Truck': return 4500000;
    case 'Tipper Truck': return 3200000;
    case 'Intermediate Truck': return 1800000;
    case 'Light Commercial Vehicle': return 1200000;
    case 'Pickup': return 800000;
    case 'Delivery Van': return 1100000;
    case 'Mini Bus': return 1000000;
    case 'Mini Truck': return 800000;
    default: return 2000000;
  }
};

export default function AnalyticsPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [v, t, m, f] = await Promise.all([
          apiService.getVehicles(),
          apiService.getTrips(),
          apiService.getMaintenanceLogs(),
          apiService.getFuelLogs(),
        ]);
        setVehicles(v);
        setTrips(t);
        setMaintenanceLogs(m);
        setFuelLogs(f);
      } catch (err) {
        toast.error('Failed to load analytical metrics', {
          description: (err as Error).message,
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute stats per vehicle
  const reportMetrics = useMemo<VehicleReportMetrics[]>(() => {
    return vehicles.map((v) => {
      // Completed Trips details
      const vehicleTrips = trips.filter((t) => t.vehicleId === v.id && t.status === 'Completed');
      const totalDistance = vehicleTrips.reduce((sum, t) => sum + t.plannedDistance, 0);
      const totalRevenue = vehicleTrips.reduce((sum, t) => sum + t.revenue, 0);

      // Fuel Logs details
      const vehicleFuel = fuelLogs.filter((f) => f.vehicleId === v.id);
      const totalFuelLiters = vehicleFuel.reduce((sum, f) => sum + f.volume, 0);
      const totalFuelCost = vehicleFuel.reduce((sum, f) => sum + f.cost, 0);

      // Maintenance Logs details
      const vehicleMaintenance = maintenanceLogs.filter((m) => m.vehicleId === v.id && m.status === 'Completed');
      const totalMaintenanceCost = vehicleMaintenance.reduce((sum, m) => sum + m.cost, 0);

      // Calculations
      const fuelEfficiency = totalFuelLiters > 0 
        ? `${(totalDistance / totalFuelLiters).toFixed(2)} km/L` 
        : 'N/A';

      const totalCost = totalFuelCost + totalMaintenanceCost;
      const acquisitionCost = getAcquisitionCost(v.type);
      
      const roiNumerator = totalRevenue - totalCost;
      const roi = acquisitionCost > 0 
        ? `${((roiNumerator / acquisitionCost) * 100).toFixed(2)}%` 
        : '0.00%';

      return {
        id: v.id,
        registrationNumber: v.registrationNumber,
        vehicleName: v.vehicleName,
        type: v.type,
        fuelEfficiency,
        totalCost,
        revenue: totalRevenue,
        roi,
      };
    });
  }, [vehicles, trips, fuelLogs, maintenanceLogs]);

  // Export to CSV utility function
  const handleExportCSV = () => {
    if (reportMetrics.length === 0) {
      toast.error('Export Empty', {
        description: 'No vehicle metrics data available to compile.',
      });
      return;
    }

    const headers = ['Registration Number', 'Vehicle Model', 'Type', 'Fuel Efficiency', 'Operational Cost (INR)', 'Total Revenue (INR)', 'Vehicle ROI (%)'];
    const rows = reportMetrics.map(m => [
      m.registrationNumber,
      m.vehicleName,
      m.type,
      m.fuelEfficiency,
      m.totalCost.toString(),
      m.revenue.toString(),
      m.roi
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transitops-report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Report Exported', {
      description: 'Vehicle metrics csv report download has started.',
    });
  };

  const columns = useMemo(() => getReportColumns(), []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Operational Reports</h1>
          <p className="text-sm text-muted-foreground font-normal">
            Analyze vehicle efficiency, total fleet operation costs, and asset return on investment.
          </p>
        </div>
        <Button onClick={handleExportCSV} size="sm" variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download CSV
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={reportMetrics}
          searchPlaceholder="Search reports by registration plate..."
        />
      )}
    </div>
  );
}
