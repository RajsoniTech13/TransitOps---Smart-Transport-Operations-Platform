import { useMemo } from 'react';
import type { TripWithRelations } from '@/features/trips/services/trip.service';
import { MOCK_VEHICLES, MOCK_DRIVERS, MOCK_TRIPS, MOCK_MAINTENANCE } from '@/data/seed';
import { addDays, isBefore } from 'date-fns';

export function useDashboardMetrics() {
  const metrics = useMemo(() => {
    // KPI Grid Calculations
    const totalVehicles = MOCK_VEHICLES.length;
    const activeTrips = MOCK_TRIPS.filter(t => t.status === 'Dispatched').length;
    const availableDrivers = MOCK_DRIVERS.filter(d => d.status === 'Available').length;
    
    // Revenue for completed trips
    const monthlyRevenue = MOCK_TRIPS
      .filter(t => t.status === 'Completed')
      .reduce((sum, trip) => sum + trip.revenue, 0);

    // Vehicle Status Distribution (Donut Chart)
    const vehicleStatusData = [
      { name: 'Available', value: MOCK_VEHICLES.filter(v => v.status === 'Available').length },
      { name: 'On Trip', value: MOCK_VEHICLES.filter(v => v.status === 'On Trip').length },
      { name: 'In Shop', value: MOCK_VEHICLES.filter(v => v.status === 'In Shop').length },
      { name: 'Retired', value: MOCK_VEHICLES.filter(v => v.status === 'Retired').length },
    ].filter(d => d.value > 0);

    // Fleet Utilization (Area Chart) - Mocking historical data based on trips
    const utilizationData = Array.from({ length: 7 }).map((_, i) => ({
      name: `Day ${i + 1}`,
      trips: Math.floor(Math.random() * 20) + 10,
    }));

    // Recent Trips Table
    const recentTrips = [...MOCK_TRIPS]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map(trip => {
        // Hydrate relations manually since we are bypassing the service layer for now
        const vehicle = MOCK_VEHICLES.find(v => v.id === trip.vehicleId);
        const driver = MOCK_DRIVERS.find(d => d.id === trip.driverId);
        return { ...trip, vehicle, driver } as unknown as TripWithRelations;
      });

    // Alerts Panel
    const expiringThreshold = addDays(new Date(), 30);
    const licenseAlerts = MOCK_DRIVERS.filter(d => 
      isBefore(new Date(d.licenseExpiryDate), expiringThreshold)
    ).map(d => ({
      id: d.id,
      title: `\${d.name}'s License Expiring`,
      description: `Expires on \${new Date(d.licenseExpiryDate).toLocaleDateString()}`,
      type: 'warning' as const,
    }));

    const maintenanceAlerts = MOCK_MAINTENANCE
      .filter(m => m.status === 'Open')
      .map(m => {
        const vehicle = MOCK_VEHICLES.find(v => v.id === m.vehicleId);
        return {
          id: `m-\${m.id}`,
          title: `\${vehicle?.registrationNumber} requires maintenance`,
          description: m.description,
          type: 'error' as const,
        };
      });

    return {
      kpi: {
        totalVehicles,
        activeTrips,
        availableDrivers,
        monthlyRevenue,
      },
      charts: {
        vehicleStatusData,
        utilizationData,
      },
      recentTrips,
      alerts: [...licenseAlerts, ...maintenanceAlerts].slice(0, 5),
    };
  }, []);

  return metrics;
}
