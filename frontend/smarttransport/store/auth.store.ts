import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/database.types';
import type { UserRole } from '@/constants/enums';
import { hasPermission, getAllowedActions, type Resource, type Action } from '@/constants/rbac';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (user: User) => void;
  logout: () => void;
  
  // Demo helper: allows fast switching between roles without full login
  switchRole: (role: UserRole) => void;
  
  // Permission helpers
  can: (action: Action, resource: Resource) => boolean;
  getAllowed: (resource: Resource) => Action[];
}

// Initial mock user for the demo
const MOCK_USER: User = {
  id: 1,
  email: 'raj@transitops.com',
  role: 'Fleet Manager',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  deletedAt: null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: MOCK_USER,
      isAuthenticated: true, // Start authenticated for demo purposes
      isLoading: false,

      login: (user) => set({ user, isAuthenticated: true }),
      
      logout: () => set({ user: null, isAuthenticated: false }),
      
      switchRole: (role) => 
        set((state) => ({
          user: state.user ? { ...state.user, role } : null,
        })),

      can: (action, resource) => {
        const role = get().user?.role;
        if (!role) return false;
        return hasPermission(role, resource, action);
      },
      
      getAllowed: (resource) => {
        const role = get().user?.role;
        if (!role) return [];
        return getAllowedActions(role, resource);
      },
    }),
    {
      name: 'transitops-auth',
      // Only persist the user and auth state
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);
