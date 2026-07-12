'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDriverStore } from '@/store/driver.store';
import { driverService } from '@/features/drivers/services/driver.service';
import type { Driver } from '@/types/database.types';
import { PageHeader, StatusBadge, MetricCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Edit, ShieldAlert, Activity, ShieldCheck, Phone, AlertCircle } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { DriverFormSheet } from '@/features/drivers/components/driver-form-sheet';
import { SafetyScoreBadge } from '@/features/drivers/components/safety-score-badge';
import { isBefore, addDays } from 'date-fns';

export default function DriverDetailPage() {
  const params = useParams();
  const router = useRouter();
  const driverId = parseInt(params.id as string, 10);
  const { can } = usePermissions();

  const [driver, setDriver] = useState<Driver | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    const fetchDriver = async () => {
      try {
        setIsLoading(true);
        const data = await driverService.getById(driverId);
        setDriver(data);
      } catch (error) {
        console.error('Failed to fetch driver', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDriver();
  }, [driverId, isFormOpen]);

  if (!can('view', 'drivers')) {
    return <div className="p-8 text-center text-muted-foreground">Access Denied</div>;
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-12">
        <AlertCircle className="size-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Driver not found</h2>
        <Button variant="outline" onClick={() => router.push('/drivers')}>
          <ArrowLeft className="mr-2 size-4" /> Back to Drivers
        </Button>
      </div>
    );
  }

  const isLicenseExpiring = isBefore(new Date(driver.licenseExpiryDate), addDays(new Date(), 30));

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/drivers')}>
          <ArrowLeft className="size-4" />
        </Button>
        <PageHeader
          title={driver.name}
          description={`License: \${driver.licenseNumber}`}
          actions={
            can('update', 'drivers') ? (
              <Button onClick={() => setIsFormOpen(true)}>
                <Edit className="mr-2 size-4" /> Edit Details
              </Button>
            ) : undefined
          }
        />
      </div>

      {isLicenseExpiring && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive-foreground">
          <ShieldAlert className="size-5 text-destructive" />
          <div className="flex flex-col">
            <span className="font-semibold">License Expiring Soon</span>
            <span className="text-sm">This driver's license will expire on {new Date(driver.licenseExpiryDate).toLocaleDateString()}. Please update it.</span>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Status"
          value={<StatusBadge status={driver.status} />}
          icon={Activity}
        />
        <MetricCard
          label="Safety Score"
          value={<SafetyScoreBadge score={driver.safetyScore} className="text-base px-3 py-1" />}
          icon={ShieldCheck}
        />
        <MetricCard
          label="Contact"
          value={driver.contactNumber}
          icon={Phone}
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trips">Trip History</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-semibold">Driver Information</h3>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">License Category</dt>
                <dd className="mt-1 text-sm">{driver.licenseCategory}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">License Expiry</dt>
                <dd className="mt-1 text-sm">{new Date(driver.licenseExpiryDate).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">User Account Link</dt>
                <dd className="mt-1 text-sm">{driver.userId ? `Linked (ID: \${driver.userId})` : 'Not Linked'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Joined At</dt>
                <dd className="mt-1 text-sm">{new Date(driver.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>
        </TabsContent>
        <TabsContent value="trips">
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            Trips integration (Step 10) will be rendered here.
          </div>
        </TabsContent>
      </Tabs>

      <DriverFormSheet 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        driver={driver}
      />
    </div>
  );
}
