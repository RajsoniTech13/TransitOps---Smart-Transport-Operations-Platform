'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import type { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, Expense } from '@/types';
import { MetricCard } from '@/components/dashboard/metric-card';
import { FinancialChart } from '@/components/dashboard/financial-chart';
import { FleetStatusChart } from '@/components/dashboard/fleet-status-chart';
import { 
  Truck, 
  Route, 
  Users, 
  TrendingUp, 
  Activity,
  AlertTriangle 
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

// Helper to deduce Region from Indian State registration plates
const getRegionFromReg = (reg: string): 'North' | 'South' | 'West' | 'East' | 'Central' => {
  const code = reg.substring(0, 2).toUpperCase();
  if (['DL', 'UP', 'HR', 'PB'].includes(code)) return 'North';
  if (['KA', 'TN', 'TS', 'AP', 'KL'].includes(code)) return 'South';
  if (['MH', 'GJ'].includes(code)) return 'West';
  if (['WB', 'OR', 'OD', 'JH', 'BR'].includes(code)) return 'East';
  return 'Central';
};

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

export default function DashboardPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters State
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [v, d, t, m, f, e] = await Promise.all([
          apiService.getVehicles(),
          apiService.getDrivers(),
          apiService.getTrips(),
          apiService.getMaintenanceLogs(),
          apiService.getFuelLogs(),
          apiService.getExpenses(),
        ]);
        setVehicles(v);
        setDrivers(d);
        setTrips(t);
        setMaintenanceLogs(m);
        setFuelLogs(f);
        setExpenses(e);
      } catch (err) {
        console.error('Error fetching dashboard statistics:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered vehicles array based on active filters
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const typeMatches = vehicleTypeFilter === 'all' || v.type === vehicleTypeFilter;
      const statusMatches = statusFilter === 'all' || v.status === statusFilter;
      const regionMatches = regionFilter === 'all' || getRegionFromReg(v.registrationNumber) === regionFilter;
      return typeMatches && statusMatches && regionMatches;
    });
  }, [vehicles, vehicleTypeFilter, statusFilter, regionFilter]);

  const filteredVehicleIds = useMemo(() => new Set(filteredVehicles.map(v => v.id)), [filteredVehicles]);

  // Aggregated Metrics based on filtered vehicles
  const metrics = useMemo(() => {
    const totalVehicles = filteredVehicles.length;
    if (totalVehicles === 0) {
      return {
        utilization: 0,
        activeVehicles: 0,
        availableVehicles: 0,
        inMaintenanceVehicles: 0,
        retiredVehicles: 0,
        activeTrips: 0,
        pendingTrips: 0,
        driversOnDuty: 0,
        globalRoi: 0,
        financialChartData: [],
        statusChartData: []
      };
    }

    // Status counts
    const activeVehicles = filteredVehicles.filter(v => v.status === 'On Trip').length;
    const availableVehicles = filteredVehicles.filter(v => v.status === 'Available').length;
    const inMaintenanceVehicles = filteredVehicles.filter(v => v.status === 'In Shop').length;
    const retiredVehicles = filteredVehicles.filter(v => v.status === 'Retired').length;

    // Fleet utilization %
    const utilization = Math.round((activeVehicles / totalVehicles) * 100);

    // Trips matching filtered vehicles
    const matchingTrips = trips.filter(t => filteredVehicleIds.has(t.vehicleId));
    const activeTrips = matchingTrips.filter(t => t.status === 'Active').length;
    const pendingTrips = matchingTrips.filter(t => t.status === 'Pending').length;

    // Active drivers on duty matching filtered trips
    const activeDriverIds = new Set(matchingTrips.filter(t => t.status === 'Active').map(t => t.driverId));
    const driversOnDuty = drivers.filter(d => activeDriverIds.has(d.id)).length;

    // Global Vehicle ROI computation
    let totalRevenue = 0;
    let totalMaintenanceCost = 0;
    let totalFuelCost = 0;
    let totalAcquisitionCost = 0;

    // Sum revenue from all trips linked to filtered vehicles
    matchingTrips.forEach(t => {
      if (t.status === 'Completed' || t.status === 'Active') {
        totalRevenue += t.revenue;
      }
    });

    // Sum maintenance costs linked to filtered vehicles
    maintenanceLogs.forEach(m => {
      if (filteredVehicleIds.has(m.vehicleId)) {
        totalMaintenanceCost += m.cost;
      }
    });

    // Sum fuel costs linked to filtered vehicles
    fuelLogs.forEach(f => {
      if (filteredVehicleIds.has(f.vehicleId)) {
        totalFuelCost += f.cost;
      }
    });

    // Sum acquisition cost of filtered vehicles
    filteredVehicles.forEach(v => {
      totalAcquisitionCost += getAcquisitionCost(v.type);
    });

    // ROI formula calculation
    const roiDenominator = totalAcquisitionCost;
    const roiNumerator = totalRevenue - (totalMaintenanceCost + totalFuelCost);
    const globalRoi = roiDenominator > 0 ? (roiNumerator / roiDenominator) * 100 : 0;

    // Recharts Financial Data (Monthly aggregated mock layout)
    const financialChartData = [
      { name: 'Prev Qtr', revenue: totalRevenue * 0.4, cost: (totalFuelCost + totalMaintenanceCost) * 0.4 },
      { name: 'Last Month', revenue: totalRevenue * 0.8, cost: (totalFuelCost + totalMaintenanceCost) * 0.85 },
      { name: 'Current Month', revenue: totalRevenue, cost: totalFuelCost + totalMaintenanceCost }
    ];

    // Recharts Pie Chart status breakdown
    const statusChartData = [
      { name: 'Available', value: availableVehicles },
      { name: 'On Trip', value: activeVehicles },
      { name: 'In Shop', value: inMaintenanceVehicles },
      { name: 'Retired', value: retiredVehicles },
    ].filter(item => item.value > 0);

    return {
      utilization,
      activeVehicles,
      availableVehicles,
      inMaintenanceVehicles,
      retiredVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      globalRoi,
      financialChartData,
      statusChartData
    };
  }, [filteredVehicles, filteredVehicleIds, trips, drivers, maintenanceLogs, fuelLogs]);

  // Unique list of vehicle types for the filter dropdown
  const vehicleTypes = useMemo(() => {
    const types = new Set(vehicles.map(v => v.type));
    return Array.from(types);
  }, [vehicles]);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-96" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-[380px] col-span-2" />
          <Skeleton className="h-[380px] col-span-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Dashboard Top Header & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Operational Dashboard</h1>
          <p className="text-sm text-muted-foreground">Fleet utilization, KPIs, and ROI indicators.</p>
        </div>

        {/* Filters Panel */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-[160px]">
            <Select value={vehicleTypeFilter} onValueChange={(val) => setVehicleTypeFilter(val || 'all')}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Vehicle Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {vehicleTypes.map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-[140px]">
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="On Trip">On Trip</SelectItem>
                <SelectItem value="In Shop">In Shop</SelectItem>
                <SelectItem value="Retired">Retired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-[140px]">
            <Select value={regionFilter} onValueChange={(val) => setRegionFilter(val || 'all')}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="North">North</SelectItem>
                <SelectItem value="South">South</SelectItem>
                <SelectItem value="West">West</SelectItem>
                <SelectItem value="East">East</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard 
          title="Fleet Utilization"
          value={`${metrics.utilization}%`}
          icon={Activity}
          description={`${metrics.activeVehicles} on trip / ${filteredVehicles.length} vehicles`}
          trend={{ value: 3.2, isPositive: true }}
        />
        <MetricCard 
          title="Vehicle Status"
          value={metrics.activeVehicles + metrics.availableVehicles}
          icon={Truck}
          description={`${metrics.availableVehicles} available / ${metrics.inMaintenanceVehicles} in shop`}
        />
        <MetricCard 
          title="Trips Tracking"
          value={metrics.activeTrips + metrics.pendingTrips}
          icon={Route}
          description={`${metrics.activeTrips} active / ${metrics.pendingTrips} pending`}
        />
        <MetricCard 
          title="Drivers On Duty"
          value={metrics.driversOnDuty}
          icon={Users}
          description="Drivers currently driving"
          trend={{ value: 5.4, isPositive: true }}
        />
        <MetricCard 
          title="Global Vehicle ROI"
          value={`${metrics.globalRoi.toFixed(2)}%`}
          icon={TrendingUp}
          description="Revenue vs maintenance/fuel"
          trend={{ value: 1.8, isPositive: metrics.globalRoi >= 0 }}
          className={metrics.globalRoi < 0 ? 'border-rose-500/20' : ''}
        />
      </div>

      {/* Recharts Analytics Charts Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        <FinancialChart data={metrics.financialChartData} />
        <FleetStatusChart data={metrics.statusChartData} />
      </div>
    </div>
  );
}
