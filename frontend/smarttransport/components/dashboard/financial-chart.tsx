'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { BarChart2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface FinancialData {
  name: string;
  revenue: number;
  cost: number;
}

interface FinancialChartProps {
  data: FinancialData[];
}

export function FinancialChart({ data }: FinancialChartProps) {
  const hasData = data && data.length > 0 && data.some(d => d.revenue > 0 || d.cost > 0);

  return (
    <Card className="col-span-1 border-border shadow-none bg-card md:col-span-2">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Financial Performance</CardTitle>
        <CardDescription>Comparison of trip revenues vs. operational costs (fuel & maintenance)</CardDescription>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <div className="flex h-[300px] items-center justify-center">
            <EmptyState 
              icon={BarChart2} 
              title="No analytics available" 
              description="There is no financial data to display for the current filter selection."
            />
          </div>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.3)' }}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                  labelStyle={{ fontWeight: 'bold' }}
                  formatter={(value: any, name: any) => [
                    formatCurrency(Number(value) || 0), 
                    name === 'revenue' ? 'Revenue' : 'Operational Cost'
                  ]}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span className="text-xs font-medium text-muted-foreground capitalize">
                      {value === 'revenue' ? 'Revenue' : 'Operational Cost'}
                    </span>
                  )}
                />
                <Bar 
                  dataKey="revenue" 
                  fill="#10b981" // Emerald 500
                  radius={[4, 4, 0, 0]}
                  maxBarSize={45} 
                />
                <Bar 
                  dataKey="cost" 
                  fill="#f43f5e" // Rose 500
                  radius={[4, 4, 0, 0]}
                  maxBarSize={45} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
