'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface UtilizationData {
  name: string;
  trips: number;
}

interface FleetUtilizationChartProps {
  data: UtilizationData[];
}

export function FleetUtilizationChart({ data }: FleetUtilizationChartProps) {
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Fleet Utilization (Past 7 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorTrips" x1="0" y1="0" x2="0" y2="1">
<<<<<<< HEAD
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
=======
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                </linearGradient>
              </defs>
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
<<<<<<< HEAD
                tickFormatter={(value) => `\${value}`}
=======
                tickFormatter={(value) => `${value}`}
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
              />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: 'var(--radius)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="trips" 
<<<<<<< HEAD
                stroke="hsl(var(--primary))" 
=======
                stroke="var(--primary)" 
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorTrips)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
