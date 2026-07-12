<<<<<<< HEAD
'use client';
import { ShieldAlert } from "lucide-react";

import { PageHeader } from '@/components/shared';
import { useDashboardMetrics } from '@/features/dashboard/hooks/use-dashboard-metrics';
import { KPIGrid } from '@/features/dashboard/components/kpi-grid';
import { VehicleStatusDonut } from '@/features/dashboard/components/vehicle-status-donut';
import { FleetUtilizationChart } from '@/features/dashboard/components/fleet-utilization-chart';
import { RecentTripsTable } from '@/features/dashboard/components/recent-trips-table';
import { AlertsPanel } from '@/features/dashboard/components/alerts-panel';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { EmptyState } from '@/components/shared';

export default function DashboardPage() {
  const metrics = useDashboardMetrics();
  const { can } = usePermissions();

  // Simple RBAC check (Dashboard is generally viewable by everyone, 
  // but if we had strict restrictions, we could handle them here).
  if (!can('view', 'dashboard')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view the dashboard."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your fleet operations and performance."
      />
      
      {/* KPI Grid */}
      <KPIGrid {...metrics.kpi} />

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FleetUtilizationChart data={metrics.charts.utilizationData} />
        <VehicleStatusDonut data={metrics.charts.vehicleStatusData} />
      </div>

      {/* Bottom Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <RecentTripsTable trips={metrics.recentTrips} />
        <AlertsPanel alerts={metrics.alerts} />
      </div>
    </div>
  );
=======
import { redirect } from 'next/navigation';

export default function PlatformIndexPage() {
  redirect('/dashboard');
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}
