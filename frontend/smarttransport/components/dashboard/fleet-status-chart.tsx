'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { BarChart2 } from 'lucide-react';

interface StatusData {
  name: string;
  value: number;
}

interface FleetStatusChartProps {
  data: StatusData[];
}

export function FleetStatusChart({ data }: FleetStatusChartProps) {
  const hasData = data && data.length > 0 && data.some(d => d.value > 0);

  const COLORS: Record<string, string> = {
    'Available': '#10b981', // Emerald 500
    'On Trip': '#0ea5e9',   // Sky 500
    'In Shop': '#f59e0b',   // Amber 500
    'Retired': '#64748b',   // Slate 500
  };

  return (
    <Card className="col-span-1 border-border shadow-none bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Fleet Status</CardTitle>
        <CardDescription>Visual breakdown of current vehicle conditions</CardDescription>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <div className="flex h-[300px] items-center justify-center">
            <EmptyState 
              icon={BarChart2} 
              title="No status data" 
              description="There is no vehicle data available for this selection."
            />
          </div>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={105}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[entry.name] || '#10b981'} 
                      stroke="var(--background)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: any) => [`${value} Vehicles`, 'Status']}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span className="text-xs font-medium text-muted-foreground">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
