'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { CostBreakdown } from '../services/analytics.service';
import { formatCurrency } from '@/lib/utils';

interface CostBreakdownChartProps {
  data: CostBreakdown[];
}

export function CostBreakdownChart({ data }: CostBreakdownChartProps) {
<<<<<<< HEAD
  // Map standard chart colors if not provided
  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];
=======
  // Map standard chart colors using hex for Recharts compatibility
  const COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ec4899'];
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Cost Breakdown</CardTitle>
        <CardDescription>Distribution of operational expenses</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
<<<<<<< HEAD
                innerRadius={60}
                outerRadius={100}
=======
                innerRadius={70}
                outerRadius={120}
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                paddingAngle={5}
                dataKey="amount"
                nameKey="category"
              >
                {data.map((entry, index) => (
<<<<<<< HEAD
                  <Cell key={`cell-\${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
=======
                  <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} stroke="var(--background)" strokeWidth={2} />
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)'
                }}
                formatter={(value: any) => [formatCurrency(Number(value) || 0), 'Amount']}
              />
<<<<<<< HEAD
              <Legend layout="horizontal" verticalAlign="bottom" align="center" />
=======
              <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px' }} />
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
