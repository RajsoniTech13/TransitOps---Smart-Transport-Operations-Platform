import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import type { UserRole } from '@/constants/enums';
import { hasPermission, getAllowedActions, type Resource, type Action } from '@/constants/rbac';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (user: User) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  switchRole: (role: UserRole) => void;
  can: (action: Action, resource: Resource) => boolean;
  getAllowed: (resource: Resource) => Action[];
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: (user) => set({ user, isAuthenticated: true, isLoading: false }),
      logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      switchRole: (role) =>
        set((state) => ({
          user: state.user ? { ...state.user, role } : null,
          isAuthenticated: !!state.user,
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
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
