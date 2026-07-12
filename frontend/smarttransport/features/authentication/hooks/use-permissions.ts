// ==============================================
// TransitOps — Hook: usePermissions
// ==============================================
// React hook wrapper around the auth store's RBAC methods.
// Use this inside components to conditionally render UI elements based on permissions.

import { useAuthStore } from '@/store/auth.store';
import type { Resource, Action } from '@/constants/rbac';

export function usePermissions() {
  const can = useAuthStore((state) => state.can);
  const getAllowed = useAuthStore((state) => state.getAllowed);
  const role = useAuthStore((state) => state.user?.role);

  return {
    /** Check if current user can perform Action on Resource */
    can,
    /** Get all allowed actions for a specific resource */
    getAllowed,
    /** Check if user can perform multiple actions (returns true if ALL are allowed) */
    canAll: (actions: Action[], resource: Resource) => 
      actions.every((action) => can(action, resource)),
    /** Check if user can perform ANY of the listed actions */
    canAny: (actions: Action[], resource: Resource) => 
      actions.some((action) => can(action, resource)),
    /** Expose raw role string if needed for specific logic (avoid if possible, prefer 'can') */
    role,
  };
}
