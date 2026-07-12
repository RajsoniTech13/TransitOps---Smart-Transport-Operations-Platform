'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Upload } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { documentSchema, type DocumentFormData } from '@/features/documents/schemas/document.schemas';
import { useDocumentStore } from '@/store/document.store';
import { useVehicleStore } from '@/store/vehicle.store';
import { useDriverStore } from '@/store/driver.store';

interface DocumentUploadDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocumentUploadDialog({ isOpen, onOpenChange }: DocumentUploadDialogProps) {
  const { uploadDocument } = useDocumentStore();
  const { vehicles, fetchVehicles } = useVehicleStore();
  const { drivers, fetchDrivers } = useDriverStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchVehicles();
      fetchDrivers();
    }
  }, [isOpen, fetchVehicles, fetchDrivers]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema) as any,
    defaultValues: {
      entityType: 'Vehicle',
      entityId: 0,
      documentType: '',
      title: '',
      fileUrl: 'https://example.com/simulated-upload.pdf', // Mock URL
      expiryDate: '',
    },
  });

  const entityTypeValue = watch('entityType');
  const entityIdValue = watch('entityId');
  const docTypeValue = watch('documentType');

  const onSubmit = async (data: DocumentFormData) => {
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsSubmitting(true);
    try {
      // Use mock URL for file
      const submissionData = {
        ...data,
        fileUrl: URL.createObjectURL(file), // Generate local blob URL for demo
      };
      
      await uploadDocument(submissionData);
      toast.success('Document uploaded successfully');
      reset();
      setFile(null);
      onOpenChange(false);
    } catch (error) {
      toast.error((error as Error).message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) {
        reset();
        setFile(null);
      }
    }}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0">
        <div className="p-6 pb-2">
          <SheetHeader>
            <SheetTitle>Upload Document</SheetTitle>
            <SheetDescription>
              Upload a compliance document for a vehicle or driver.
            </SheetDescription>
          </SheetHeader>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6 pt-2">
            <div className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="entityType">Related To</Label>
                  <Select 
                    value={entityTypeValue} 
                    onValueChange={(val) => {
                      if (!val) return;
                      setValue('entityType', val as 'Vehicle' | 'Driver', { shouldValidate: true });
                      setValue('entityId', 0); // Reset ID
                    }}
                  >
                    <SelectTrigger className={errors.entityType ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Vehicle">Vehicle</SelectItem>
                      <SelectItem value="Driver">Driver</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.entityType && <p className="text-sm text-destructive">{errors.entityType.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="entityId">{entityTypeValue}</Label>
                  <Select 
                    value={entityIdValue ? entityIdValue.toString() : ''} 
                    onValueChange={(val) => {
                      if (val) setValue('entityId', parseInt(val, 10), { shouldValidate: true });
                    }}
                    disabled={!entityTypeValue}
                  >
                    <SelectTrigger className={errors.entityId ? 'border-destructive' : ''}>
                      <SelectValue placeholder={`Select \${entityTypeValue.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {entityTypeValue === 'Vehicle' && vehicles.map(v => (
                        <SelectItem key={v.id} value={v.id.toString()}>
                          {v.registrationNumber}
                        </SelectItem>
                      ))}
                      {entityTypeValue === 'Driver' && drivers.map(d => (
                        <SelectItem key={d.id} value={d.id.toString()}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.entityId && <p className="text-sm text-destructive">{errors.entityId.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="documentType">Document Type</Label>
                  <Select 
                    value={docTypeValue} 
                    onValueChange={(val) => {
                      if (val) setValue('documentType', val, { shouldValidate: true });
                    }}
                  >
                    <SelectTrigger className={errors.documentType ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {entityTypeValue === 'Vehicle' ? (
                        <>
                          <SelectItem value="Registration">Registration</SelectItem>
                          <SelectItem value="Insurance">Insurance</SelectItem>
                          <SelectItem value="Permit">Permit</SelectItem>
                          <SelectItem value="Inspection">Inspection Report</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="License">License Copy</SelectItem>
                          <SelectItem value="Medical">Medical Certificate</SelectItem>
                          <SelectItem value="BackgroundCheck">Background Check</SelectItem>
                        </>
                      )}
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.documentType && <p className="text-sm text-destructive">{errors.documentType.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date (Optional)</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    {...register('expiryDate')}
                  />
                  {errors.expiryDate && <p className="text-sm text-destructive">{errors.expiryDate.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. 2026 Insurance Policy"
                  {...register('title')}
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>File Upload</Label>
                <div 
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 transition-colors \${
                    file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-muted/30'
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setFile(e.target.files[0]);
                      }
                    }}
                  />
                  <Label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <div className="p-3 bg-background rounded-full border shadow-sm">
                      <Upload className="size-5 text-muted-foreground" />
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-sm font-medium">
                        {file ? file.name : 'Click to select a file'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {file ? `\${(file.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, JPG, PNG up to 10MB'}
                      </p>
                    </div>
                  </Label>
                </div>
              </div>

            </div>
          </ScrollArea>
          
          <div className="p-6 border-t bg-muted/20 flex justify-end gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Upload Document
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
