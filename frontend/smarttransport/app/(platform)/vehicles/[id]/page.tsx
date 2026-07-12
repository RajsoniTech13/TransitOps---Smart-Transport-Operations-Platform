'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useVehicleStore } from '@/store/vehicle.store';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import type { Vehicle } from '@/types/database.types';
import { PageHeader, StatusBadge, MetricCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Edit, AlertTriangle, Activity, Gauge, Weight, Banknote, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { VehicleFormSheet } from '@/features/vehicles/components/vehicle-form-sheet';

export default function VehicleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const vehicleId = parseInt(params.id as string, 10);
  const { can } = usePermissions();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setIsLoading(true);
        const data = await vehicleService.getById(vehicleId);
        setVehicle(data);
      } catch (error) {
        console.error('Failed to fetch vehicle', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVehicle();
  }, [vehicleId, isFormOpen]); // Refetch after edit closes

  if (!can('view', 'vehicles')) {
    return <div className="p-8 text-center text-muted-foreground">Access Denied</div>;
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-12">
        <AlertCircle className="size-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Vehicle not found</h2>
        <Button variant="outline" onClick={() => router.push('/vehicles')}>
          <ArrowLeft className="mr-2 size-4" /> Back to Vehicles
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/vehicles')}>
          <ArrowLeft className="size-4" />
        </Button>
        <PageHeader
          title={vehicle.vehicleName}
          description={`Registration: \${vehicle.registrationNumber}`}
          actions={
            can('update', 'vehicles') ? (
              <Button onClick={() => setIsFormOpen(true)}>
                <Edit className="mr-2 size-4" /> Edit Details
              </Button>
            ) : undefined
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Status"
          value={<StatusBadge status={vehicle.status} />}
          icon={Activity}
        />
        <MetricCard
          label="Odometer"
          value={`\${vehicle.currentOdometer.toLocaleString()} km`}
          icon={Gauge}
        />
        <MetricCard
          label="Max Capacity"
          value={`\${vehicle.maxLoadCapacity.toLocaleString()} kg`}
          icon={Weight}
        />
        <MetricCard
          label="Acquisition Cost"
          value={formatCurrency(vehicle.acquisitionCost)}
          icon={Banknote}
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trips">Trips</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="fuel">Fuel Logs</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-semibold">Vehicle Information</h3>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Model</dt>
                <dd className="mt-1 text-sm">{vehicle.model}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Type</dt>
                <dd className="mt-1 text-sm">{vehicle.type}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Operating Region</dt>
                <dd className="mt-1 text-sm">{vehicle.region}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Added to Fleet</dt>
                <dd className="mt-1 text-sm">{new Date(vehicle.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>
        </TabsContent>
        <TabsContent value="trips">
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            Trips integration (Step 10) will be rendered here.
          </div>
        </TabsContent>
        <TabsContent value="maintenance">
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            Maintenance integration (Step 11) will be rendered here.
          </div>
        </TabsContent>
        <TabsContent value="fuel">
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            Fuel logs integration (Step 12) will be rendered here.
          </div>
        </TabsContent>
        <TabsContent value="documents">
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            Documents integration (Step 15) will be rendered here.
          </div>
        </TabsContent>
      </Tabs>

      <VehicleFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        vehicle={vehicle}
      />
    </div>
  );
}
