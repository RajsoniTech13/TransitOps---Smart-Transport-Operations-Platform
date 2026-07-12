'use client';

import { MetricCard } from '@/components/shared';
import { Truck, Route, Users, IndianRupee } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface KPIGridProps {
  totalVehicles: number;
  activeTrips: number;
  availableDrivers: number;
  monthlyRevenue: number;
}

export function KPIGrid({
  totalVehicles,
  activeTrips,
  availableDrivers,
  monthlyRevenue,
}: KPIGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title="Total Vehicles"
        value={totalVehicles.toString()}
        icon={<Truck className="size-4" />}
        trend={{ value: 4.5, isPositive: true }}
      />
      <MetricCard
        title="Active Trips"
        value={activeTrips.toString()}
        icon={<Route className="size-4" />}
        trend={{ value: 12, isPositive: true }}
      />
      <MetricCard
        title="Available Drivers"
        value={availableDrivers.toString()}
        icon={<Users className="size-4" />}
        trend={{ value: 2.1, isPositive: false }}
      />
      <MetricCard
        title="Monthly Revenue"
        value={formatCurrency(monthlyRevenue)}
        icon={<IndianRupee className="size-4" />}
        trend={{ value: 8.2, isPositive: true }}
      />
    </div>
  );
}
