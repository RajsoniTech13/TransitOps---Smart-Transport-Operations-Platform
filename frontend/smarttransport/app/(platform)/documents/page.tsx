'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { Document as DocType, Vehicle } from '@/types';
import { getDocumentColumns } from '@/components/documents/columns';
import { UploadDialog } from '@/components/documents/upload-dialog';
import { DataTable } from '@/components/vehicles/data-table'; // Reuse DataTable
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentsPage() {
  const { user } = useAuthStore();
  const [documents, setDocuments] = useState<DocType[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog state
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [docsData, vehiclesData] = await Promise.all([
        apiService.getDocuments(),
        apiService.getVehicles(),
      ]);
      setDocuments(docsData);
      setVehicles(vehiclesData);
    } catch (err) {
      toast.error('Failed to load compliance records', {
        description: (err as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRegisterDocument = async (
    data: Omit<DocType, 'id' | 'status' | 'entityType'> & { status: DocType['status'] }
  ) => {
    try {
      await apiService.createDocument({
        ...data,
        entityType: 'Vehicle', // Default to vehicle documents as specified in requirements
      });
      toast.success('Document Registered', {
        description: `Compliance document "${data.title}" successfully added.`,
      });
      loadData();
    } catch (err) {
      toast.error('Registration Failed', {
        description: (err as Error).message,
      });
      throw err;
    }
  };

  const columns = useMemo(() => getDocumentColumns(vehicles), [vehicles]);

  const isDriver = user?.role === 'Driver';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Compliance Documents</h1>
          <p className="text-sm text-muted-foreground font-normal">
            Track vehicle insurance, pollution certificates, national road permits, and carrier licenses.
          </p>
        </div>
        {!isDriver && (
          <Button onClick={() => setIsUploadOpen(true)} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={documents}
          searchPlaceholder="Search compliance documents by title..."
          searchKey="title"
        />
      )}

      {/* Upload document dialog */}
      <UploadDialog
        isOpen={isUploadOpen}
        onOpenChange={setIsUploadOpen}
        onSubmit={handleRegisterDocument}
        vehicles={vehicles}
      />
    </div>
  );
}
