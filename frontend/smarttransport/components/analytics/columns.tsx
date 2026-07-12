'use client';

import { ColumnDef } from '@tanstack/react-table';
import { formatCurrency } from '@/lib/utils';

export interface VehicleReportMetrics {
  id: string;
  registrationNumber: string;
  vehicleName: string;
  type: string;
  fuelEfficiency: string; // e.g. "8.25 km/L" or "N/A"
  totalCost: number;
  revenue: number;
  roi: string; // e.g. "12.45%" or "0.00%"
}

export const getReportColumns = (): ColumnDef<VehicleReportMetrics>[] => {
  return [
    {
      id: 'registrationNumber',
      accessorKey: 'registrationNumber',
      header: 'Reg. Number',
      cell: ({ row }) => (
        <span className="font-mono text-sm font-semibold text-foreground">
          {row.original.registrationNumber}
        </span>
      ),
    },
    {
      id: 'vehicleName',
      accessorKey: 'vehicleName',
      header: 'Vehicle Model',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{row.original.vehicleName}</span>
          <span className="text-xs text-muted-foreground">{row.original.type}</span>
        </div>
      ),
    },
    {
      id: 'fuelEfficiency',
      accessorKey: 'fuelEfficiency',
      header: 'Fuel Efficiency',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground">
          {row.original.fuelEfficiency}
        </span>
      ),
    },
    {
      id: 'totalCost',
      accessorKey: 'totalCost',
      header: 'Operational Cost',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
          {formatCurrency(row.original.totalCost)}
        </span>
      ),
    },
    {
      id: 'revenue',
      accessorKey: 'revenue',
      header: 'Total Revenue',
      cell: ({ row }) => (
        <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {formatCurrency(row.original.revenue)}
        </span>
      ),
    },
    {
      id: 'roi',
      accessorKey: 'roi',
      header: 'Vehicle ROI (%)',
      cell: ({ row }) => {
        const roiVal = parseFloat(row.original.roi);
        const isNegative = roiVal < 0;
        
        return (
          <span className={`text-sm font-bold ${isNegative ? 'text-rose-500' : 'text-emerald-500'}`}>
            {row.original.roi}
          </span>
        );
      },
    },
  ];
};
