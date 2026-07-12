import { create } from 'zustand';
import { documentService, type DocumentWithEntity } from '@/features/documents/services/document.service';
import type { DocumentFormData } from '@/features/documents/schemas/document.schemas';

interface DocumentState {
  documents: DocumentWithEntity[];
  isLoading: boolean;
  error: string | null;

  fetchDocuments: () => Promise<void>;
  uploadDocument: (data: DocumentFormData) => Promise<DocumentWithEntity>;
  deleteDocument: (id: number) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>()((set) => ({
  documents: [],
  isLoading: false,
  error: null,

  fetchDocuments: async () => {
    set({ isLoading: true, error: null });
    try {
      const documents = await documentService.getAll();
      set({ documents, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  uploadDocument: async (data) => {
    const newDoc = await documentService.upload(data);
    set((state) => ({ documents: [newDoc, ...state.documents] }));
    return newDoc;
  },

  deleteDocument: async (id) => {
    await documentService.delete(id);
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    }));
  },
}));
