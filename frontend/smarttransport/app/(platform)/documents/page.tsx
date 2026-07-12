'use client';

import {  useEffect, useState } from 'react';
import { useDocumentStore } from '@/store/document.store';
import { PageHeader, DataTable, EmptyState, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Plus, Download, Trash, AlertTriangle, FileText } from 'lucide-react';
import { type ColumnDef } from '@tanstack/react-table';
import type { DocumentWithEntity } from '@/features/documents/services/document.service';
import { DocumentUploadDialog } from '@/features/documents/components/document-upload-dialog';
import { usePermissions } from '@/features/authentication/hooks/use-permissions';
import { isBefore, addDays } from 'date-fns';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

export default function DocumentsPage() {
  const { documents, fetchDocuments, deleteDocument } = useDocumentStore();
  const { can } = usePermissions();
  
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentWithEntity | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleDelete = (doc: DocumentWithEntity) => {
    setSelectedDoc(doc);
    setIsDeleteOpen(true);
  };

  const executeDelete = async () => {
    if (selectedDoc) {
      await deleteDocument(selectedDoc.id);
    }
  };

  const columns: ColumnDef<DocumentWithEntity>[] = [
    {
      accessorKey: 'title',
      header: 'Document',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 font-medium">
          <FileText className="size-4 text-muted-foreground" />
          {row.getValue('title')}
        </div>
      ),
    },
    {
      accessorKey: 'documentType',
      header: 'Type',
      cell: ({ row }) => <Badge variant="outline">{row.getValue('documentType')}</Badge>,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      id: 'entity',
      header: 'Related To',
      cell: ({ row }) => {
        const doc = row.original;
        if (doc.entityType === 'Vehicle') {
          return (
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Vehicle</span>
              <span>{doc.vehicle?.registrationNumber || `ID: \${doc.entityId}`}</span>
            </div>
          );
        } else {
          return (
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Driver</span>
              <span>{doc.driver?.name || `ID: \${doc.entityId}`}</span>
            </div>
          );
        }
      },
    },
    {
      accessorKey: 'expiryDate',
      header: 'Expiry Date',
      cell: ({ row }) => {
        const expiryDateStr = row.getValue('expiryDate') as string | null;
        if (!expiryDateStr) return <span className="text-muted-foreground">—</span>;
        
        const expiryDate = new Date(expiryDateStr);
        const isExpiringSoon = isBefore(expiryDate, addDays(new Date(), 30));
        const isExpired = isBefore(expiryDate, new Date());
        
        return (
          <div className="flex items-center gap-2">
            <span className={isExpired ? 'text-destructive font-medium' : ''}>
              {expiryDate.toLocaleDateString()}
            </span>
            {(isExpiringSoon || isExpired) && (
              <Tooltip>
                <TooltipTrigger>
                  <AlertTriangle className={`size-4 \${isExpired ? 'text-destructive' : 'text-warning'}`} />
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isExpired ? 'Document has expired!' : 'Document expiring within 30 days!'}</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'uploadedAt',
      header: 'Uploaded',
      cell: ({ row }) => <div className="text-muted-foreground">{new Date(row.getValue('uploadedAt')).toLocaleDateString()}</div>,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const doc = row.original;
        return (
          <div className="flex items-center justify-end gap-2">
            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="icon" title="Download">
                <Download className="size-4" />
              </Button>
            </a>
            {can('delete', 'documents') && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                title="Delete"
                onClick={() => handleDelete(doc)}
              >
                <Trash className="size-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  if (!can('view', 'documents')) {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view documents."
        icon={ShieldAlert}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Compliance & Documents"
        description="Manage vehicle registrations, permits, and driver licenses."
        actions={
          can('create', 'documents') ? (
            <Button onClick={() => setIsUploadOpen(true)}>
              <Plus className="mr-2 size-4" /> Upload Document
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={documents}
        searchKey="title"
        filters={[
          {
            column: 'documentType',
            title: 'Type',
            options: [
              { label: 'Registration', value: 'Registration' },
              { label: 'Insurance', value: 'Insurance' },
              { label: 'License', value: 'License' },
              { label: 'Medical', value: 'Medical' },
              { label: 'Permit', value: 'Permit' },
            ],
          },
        ]}
      />

      <DocumentUploadDialog 
        isOpen={isUploadOpen}
        onOpenChange={setIsUploadOpen}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Document"
        description={`Are you sure you want to delete "\${selectedDoc?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={executeDelete}
        variant="destructive"
      />
    </div>
  );
}
