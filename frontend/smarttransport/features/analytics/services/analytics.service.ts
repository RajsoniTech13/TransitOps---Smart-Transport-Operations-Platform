import { MOCK_TRIPS, MOCK_FUEL_LOGS, MOCK_MAINTENANCE, MOCK_EXPENSES } from '@/data/seed';

export interface AnalyticsSummary {
  totalRevenue: number;
  totalCosts: number;
  netProfit: number;
  profitMargin: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  costs: number;
  profit: number;
}

export interface CostBreakdown {
  category: string;
  amount: number;
  color: string;
}

export interface DriverPerformance {
  name: string;
  tripsCompleted: number;
  revenueGenerated: number;
  safetyScore: number;
}

export const analyticsService = {
  async getSummary(): Promise<AnalyticsSummary> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const totalRevenue = MOCK_TRIPS
      .filter(t => t.status === 'Completed')
      .reduce((sum, t) => sum + t.revenue, 0);

    const fuelCost = MOCK_FUEL_LOGS.reduce((sum, f) => sum + f.cost, 0);
    const maintenanceCost = MOCK_MAINTENANCE.reduce((sum, m) => sum + m.cost, 0);
    const otherCost = MOCK_EXPENSES.reduce((sum, e) => sum + e.amount, 0);
    
    const totalCosts = fuelCost + maintenanceCost + otherCost;
    const netProfit = totalRevenue - totalCosts;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    return { totalRevenue, totalCosts, netProfit, profitMargin };
  },

  async getRevenueTrend(): Promise<RevenueDataPoint[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Generate some mock trend data for the last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let baseRev = 45000;
    let baseCost = 20000;

    return months.map(month => {
      // Add some random variation
      const revenue = baseRev + (Math.random() * 15000 - 5000);
      const costs = baseCost + (Math.random() * 8000 - 2000);
      
      baseRev += 2000; // upward trend
      
      return {
        date: month,
        revenue: Math.round(revenue),
        costs: Math.round(costs),
        profit: Math.round(revenue - costs),
      };
    });
  },

  async getCostBreakdown(): Promise<CostBreakdown[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const fuelCost = MOCK_FUEL_LOGS.reduce((sum, f) => sum + f.cost, 0);
    const maintenanceCost = MOCK_MAINTENANCE.reduce((sum, m) => sum + m.cost, 0);
    const otherCost = MOCK_EXPENSES.reduce((sum, e) => sum + e.amount, 0);

    return [
      { category: 'Fuel', amount: fuelCost, color: 'var(--chart-1)' },
      { category: 'Maintenance', amount: maintenanceCost, color: 'var(--chart-2)' },
      { category: 'Other Expenses', amount: otherCost, color: 'var(--chart-3)' },
    ];
  },

  async getTopDrivers(): Promise<DriverPerformance[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock top drivers since aggregating relations perfectly here without DB is complex
    return [
      { name: 'John Doe', tripsCompleted: 42, revenueGenerated: 125000, safetyScore: 98 },
      { name: 'Alice Smith', tripsCompleted: 38, revenueGenerated: 112000, safetyScore: 95 },
      { name: 'Bob Johnson', tripsCompleted: 35, revenueGenerated: 105000, safetyScore: 92 },
      { name: 'Sarah Williams', tripsCompleted: 31, revenueGenerated: 94000, safetyScore: 88 },
    ];
  }
};
