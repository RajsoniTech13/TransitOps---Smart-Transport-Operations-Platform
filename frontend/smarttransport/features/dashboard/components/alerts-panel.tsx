import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface AlertItem {
  id: string | number;
  title: string;
  description: string;
  type: 'warning' | 'error';
}

interface AlertsPanelProps {
  alerts: AlertItem[];
}

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="size-5 text-destructive" />
          Active Alerts
        </CardTitle>
        <CardDescription>
          Requires immediate attention
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {alerts.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No active alerts.
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-sm transition-colors \${
                    alert.type === 'error'
                      ? 'border-destructive/20 bg-destructive/5 text-destructive-foreground'
                      : 'border-warning/20 bg-warning/5 text-warning-foreground'
                  }`}
                >
                  <AlertTriangle className={`mt-0.5 size-4 shrink-0 \${alert.type === 'error' ? 'text-destructive' : 'text-warning'}`} />
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold">{alert.title}</span>
                    <span className="text-muted-foreground">{alert.description}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
