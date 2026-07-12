import { useState, useEffect } from 'react';
import { analyticsService, type AnalyticsSummary, type RevenueDataPoint, type CostBreakdown, type DriverPerformance } from '../services/analytics.service';

export function useAnalytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueDataPoint[]>([]);
  const [costData, setCostData] = useState<CostBreakdown[]>([]);
  const [driverData, setDriverData] = useState<DriverPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [sum, rev, cost, drv] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getRevenueTrend(),
          analyticsService.getCostBreakdown(),
          analyticsService.getTopDrivers(),
        ]);
        
        setSummary(sum);
        setRevenueData(rev);
        setCostData(cost);
        setDriverData(drv);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAll();
  }, []);

  return { summary, revenueData, costData, driverData, isLoading };
}
