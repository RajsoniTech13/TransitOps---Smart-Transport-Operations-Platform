'use client';

import {  useAnalytics } from '@/features/analytics/hooks/use-analytics';
import { PageHeader, MetricCard, EmptyState } from '@/components/shared';
import { RevenueChart } from '@/features/analytics/components/revenue-chart';
import { CostBreakdownChart } from '@/features/analytics/components/cost-breakdown-chart';
import { formatCurrency } from '@/lib/utils';
import { ShieldAlert } from "lucide-react";
import { Loader2, Download, Banknote, TrendingDown, TrendingUp, Percent } from 'lucide-react';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AnalyticsPage() {
  const { summary, revenueData, costData, isLoading } = useAnalytics();
  const { can } = usePermissions();

  if (!can('view', 'analytics')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view financial analytics."
        icon={ShieldAlert}
      />
    );
  }

  const handleExport = () => {
    // Mock export functionality
    toast.success('Report generated and downloaded as CSV.');
  };

  if (isLoading || !summary) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Analytics & Reports"
        description="Financial performance and operational insights."
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 size-4" /> Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Revenue"
          value={formatCurrency(summary.totalRevenue)}
          trend={12.5}
          icon={Banknote}
        />
        <MetricCard
          label="Total Costs"
          value={formatCurrency(summary.totalCosts)}
          trend={-4.2}
          icon={TrendingDown}
        />
        <MetricCard
          label="Net Profit"
          value={formatCurrency(summary.netProfit)}
          trend={18.2}
          icon={TrendingUp}
        />
        <MetricCard
          label="Profit Margin"
          value={`${summary.profitMargin.toFixed(1)}%`}
          icon={Percent}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
        <RevenueChart data={revenueData} />
        <CostBreakdownChart data={costData} />
      </div>
    </div>
  );
}
