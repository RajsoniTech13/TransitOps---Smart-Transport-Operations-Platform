'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTheme } from 'next-themes';

interface VehicleStatusData {
  name: string;
  value: number;
}

interface VehicleStatusDonutProps {
  data: VehicleStatusData[];
}

export function VehicleStatusDonut({ data }: VehicleStatusDonutProps) {
  const { theme } = useTheme();
  
  // Custom colors matching the semantic status colors
  const COLORS = {
<<<<<<< HEAD
    'Available': 'hsl(var(--success))',
    'On Trip': 'hsl(var(--info))',
    'In Shop': 'hsl(var(--warning))',
    'Retired': 'hsl(var(--muted-foreground))',
=======
    'Available': '#10b981', // Emerald 500
    'On Trip': '#0ea5e9',   // Sky 500
    'In Shop': '#f59e0b',   // Amber 500
    'Retired': '#64748b',   // Slate 500
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  };

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Fleet Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell 
<<<<<<< HEAD
                    key={`cell-\${index}`} 
                    fill={COLORS[entry.name as keyof typeof COLORS] || 'hsl(var(--primary))'} 
=======
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name as keyof typeof COLORS] || '#10b981'} 
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: 'var(--radius)'
                }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
