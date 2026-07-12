'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { RevenueDataPoint } from '../services/analytics.service';
import { formatCurrency } from '@/lib/utils';

interface RevenueChartProps {
  data: RevenueDataPoint[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Revenue vs Costs</CardTitle>
        <CardDescription>Financial performance over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.2)" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
<<<<<<< HEAD
                tickFormatter={(value) => `₹\${(value / 1000).toFixed(0)}k`} 
=======
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} 
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                dx={-10}
              />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)'
                }}
                formatter={(value: any) => [formatCurrency(Number(value) || 0), undefined]}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
<<<<<<< HEAD
              <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
              <Bar dataKey="costs" name="Costs" fill="hsl(var(--destructive)/0.7)" radius={[4, 4, 0, 0]} maxBarSize={50} />
=======
              <Bar dataKey="revenue" name="Revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={50} />
              <Bar dataKey="costs" name="Costs" fill="var(--destructive)" radius={[4, 4, 0, 0]} maxBarSize={50} />
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
