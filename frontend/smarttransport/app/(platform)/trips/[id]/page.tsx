'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { tripService, type TripWithRelations } from '@/features/trips/services/trip.service';
import { PageHeader, StatusBadge, MetricCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MapPin, Navigation, Truck, User, Calendar, DollarSign, FileText, Banknote, Map, Weight, Fuel, AlertCircle } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = parseInt(params.id as string, 10);
  const { can } = usePermissions();

  const [trip, setTrip] = useState<TripWithRelations | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        setIsLoading(true);
        const data = await tripService.getById(tripId);
        setTrip(data);
      } catch (error) {
        console.error('Failed to fetch trip', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrip();
  }, [tripId]);

  if (!can('view', 'trips')) {
    return <div className="p-8 text-center text-muted-foreground">Access Denied</div>;
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-12">
        <AlertCircle className="size-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Trip not found</h2>
        <Button variant="outline" onClick={() => router.push('/trips')}>
          <ArrowLeft className="mr-2 size-4" /> Back to Trips
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/trips')}>
          <ArrowLeft className="size-4" />
        </Button>
        <PageHeader
          title={`Trip TRP-\${trip.id}`}
          description={`Created on \${new Date(trip.createdAt).toLocaleDateString()}`}
        />
        <div className="ml-auto">
          <StatusBadge status={trip.status} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Revenue"
          value={formatCurrency(trip.revenue)}
          icon={Banknote}
        />
        <MetricCard
          label="Planned Distance"
          value={`\${trip.plannedDistance} km`}
          icon={Map}
        />
        <MetricCard
          label="Cargo Weight"
          value={`\${trip.cargoWeight.toLocaleString()} kg`}
          icon={Weight}
        />
        <MetricCard
          label="Fuel Consumed"
          value={trip.fuelConsumed ? `\${trip.fuelConsumed} L` : '—'}
          icon={Fuel}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Route Details Card */}
        <Card>
          <CardHeader>
            <CardTitle>Route Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative flex flex-col gap-6 pl-4 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-border">
              <div className="relative flex items-center gap-4">
                <div className="absolute -left-4 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-background">
                  <MapPin className="size-3 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Source</p>
                  <p className="text-lg font-semibold">{trip.source}</p>
                </div>
              </div>
              
              <div className="relative flex items-center gap-4">
                <div className="absolute -left-4 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-background">
                  <Navigation className="size-3 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Destination</p>
                  <p className="text-lg font-semibold">{trip.destination}</p>
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <dt className="text-xs text-muted-foreground">Dispatched At</dt>
                <dd className="text-sm font-medium">{trip.dispatchedAt ? new Date(trip.dispatchedAt).toLocaleString() : '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Completed At</dt>
                <dd className="text-sm font-medium">{trip.completedAt ? new Date(trip.completedAt).toLocaleString() : '—'}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Assignment Card */}
        <Card>
          <CardHeader>
            <CardTitle>Assignment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Vehicle</h4>
                {trip.vehicle ? (
                  <div className="flex justify-between items-center p-3 rounded-lg border bg-muted/30">
                    <div>
                      <p className="font-medium">{trip.vehicle.registrationNumber}</p>
                      <p className="text-sm text-muted-foreground">{trip.vehicle.vehicleName} • {trip.vehicle.type}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push(`/vehicles/\${trip.vehicleId}`)}>
                      View
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No vehicle assigned</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Driver</h4>
                {trip.driver ? (
                  <div className="flex justify-between items-center p-3 rounded-lg border bg-muted/30">
                    <div>
                      <p className="font-medium">{trip.driver.name}</p>
                      <p className="text-sm text-muted-foreground">{trip.driver.licenseNumber}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push(`/drivers/\${trip.driverId}`)}>
                      View
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No driver assigned</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
