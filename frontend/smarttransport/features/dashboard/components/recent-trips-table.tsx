import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared';
import type { Trip, Vehicle, Driver } from '@/types/database.types';
import { formatCurrency } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

type TripWithRelations = Trip & {
  vehicle?: Vehicle;
  driver?: Driver;
};

interface RecentTripsTableProps {
  trips: TripWithRelations[];
}

export function RecentTripsTable({ trips }: RecentTripsTableProps) {
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Recent Trips</CardTitle>
        <CardDescription>
          The last 5 trips created in the system.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-4 py-3 rounded-tl-md">Route</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3 rounded-tr-md">Created</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => (
                <tr key={trip.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">
                    {trip.source} &rarr; {trip.destination}
                  </td>
                  <td className="px-4 py-3">
                    {trip.vehicle?.registrationNumber || 'Unassigned'}
                  </td>
                  <td className="px-4 py-3">
                    {trip.driver?.name || 'Unassigned'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={trip.status} />
                  </td>
                  <td className="px-4 py-3">
                    {formatCurrency(trip.revenue)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDistanceToNow(new Date(trip.createdAt), { addSuffix: true })}
                  </td>
                </tr>
              ))}
              {trips.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No recent trips found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
