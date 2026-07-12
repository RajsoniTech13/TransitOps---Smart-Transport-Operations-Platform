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

import { motion } from 'framer-motion';
import { VARIANTS } from '@/design-system/animations';

export function KPIGrid({
  totalVehicles,
  activeTrips,
  availableDrivers,
  monthlyRevenue,
}: KPIGridProps) {
  return (
    <motion.div 
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      variants={VARIANTS.staggerContainer}
      initial="initial"
      animate="animate"
    >
      <MetricCard
        label="Total Vehicles"
        value={totalVehicles.toString()}
        icon={Truck}
        trend={4.5}
      />
      <MetricCard
        label="Active Trips"
        value={activeTrips.toString()}
        icon={Route}
        trend={12}
      />
      <MetricCard
        label="Available Drivers"
        value={availableDrivers.toString()}
        icon={Users}
        trend={-2.1}
      />
      <MetricCard
        label="Monthly Revenue"
        value={formatCurrency(monthlyRevenue)}
        icon={IndianRupee}
        trend={8.2}
      />
    </motion.div>
  );
}
