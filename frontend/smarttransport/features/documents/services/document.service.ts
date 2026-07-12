// ==============================================
// TransitOps — Document Service (Mocked)
// ==============================================

import { MOCK_DOCUMENTS } from '@/data/seed';
import type { Vehicle, Driver } from '@/types/database.types';
import type { DocumentFormData } from '../schemas/document.schemas';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import { driverService } from '@/features/drivers/services/driver.service';

let documents: Document[] = MOCK_DOCUMENTS.map(doc => ({
  id: doc.id,
  entityType: 'Vehicle',
  entityId: doc.vehicleId,
  documentType: doc.documentName,
  title: doc.documentName,
  fileUrl: doc.documentUrl,
  expiryDate: doc.expiryDate,
  uploadedAt: doc.createdAt
}));

export interface Document {
  id: number;
  entityType: 'Vehicle' | 'Driver';
  entityId: number;
  documentType: string;
  title: string;
  fileUrl: string;
  expiryDate: string | null;
  uploadedAt: string;
}

export type DocumentWithEntity = Document & {
  vehicle?: Vehicle;
  driver?: Driver;
};

const hydrateDocument = async (doc: Document): Promise<DocumentWithEntity> => {
  try {
    let vehicle, driver;
    if (doc.entityType === 'Vehicle') {
      vehicle = await vehicleService.getById(doc.entityId);
    } else if (doc.entityType === 'Driver') {
      driver = await driverService.getById(doc.entityId);
    }
    return { ...doc, vehicle, driver };
  } catch (e) {
    return doc;
  }
};

export const documentService = {
  async getAll(): Promise<DocumentWithEntity[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return Promise.all(documents.map(hydrateDocument));
  },

  async getByEntity(entityType: 'Vehicle' | 'Driver', entityId: number): Promise<DocumentWithEntity[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const filtered = documents.filter(d => d.entityType === entityType && d.entityId === entityId);
    return Promise.all(filtered.map(hydrateDocument));
  },

  async upload(data: DocumentFormData): Promise<DocumentWithEntity> {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate file upload delay
    
    // Validate entity exists
    if (data.entityType === 'Vehicle') {
      await vehicleService.getById(data.entityId);
    } else {
      await driverService.getById(data.entityId);
    }

    const newDoc: Document = {
      ...data,
      id: Math.max(...documents.map(d => d.id)) + 1,
      expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
      uploadedAt: new Date().toISOString(),
    };
    
    documents.push(newDoc);
    return hydrateDocument(newDoc);
  },

  async delete(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    documents = documents.filter(d => d.id !== id);
  }
};
