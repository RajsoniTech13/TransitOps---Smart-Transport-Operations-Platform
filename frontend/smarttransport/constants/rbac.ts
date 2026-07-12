// ==============================================
// TransitOps — RBAC Permission Matrix
// ==============================================
// Defines exactly which roles can perform which actions on which resources.
// The permission check is a pure function — no server calls required.

import type { UserRole } from './enums';

export type Resource =
  | 'dashboard'
  | 'vehicles'
  | 'drivers'
  | 'trips'
  | 'maintenance'
  | 'fuel'
  | 'expenses'
  | 'analytics'
  | 'documents'
  | 'settings';

export type Action = 'view' | 'create' | 'update' | 'delete' | 'dispatch' | 'export';

/**
 * Permission matrix: role → resource → allowed actions.
 *
 * If a resource is missing for a role, no actions are allowed.
 * If the actions array is empty, no actions are allowed.
 */
const PERMISSION_MATRIX: Record<UserRole, Partial<Record<Resource, Action[]>>> = {
  'Fleet Manager': {
    dashboard:   ['view'],
    vehicles:    ['view', 'create', 'update', 'delete'],
    drivers:     ['view', 'create', 'update', 'delete'],
    trips:       ['view', 'create', 'update', 'delete', 'dispatch'],
    maintenance: ['view', 'create', 'update', 'delete'],
    fuel:        ['view', 'create', 'update', 'delete'],
    expenses:    ['view', 'create', 'update', 'delete'],
    analytics:   ['view', 'export'],
    documents:   ['view', 'create', 'update', 'delete'],
    settings:    ['view', 'update'],
  },
  'Driver': {
    dashboard: ['view'],
    vehicles:  ['view'],
    drivers:   ['view'],
    trips:     ['view'],
    documents: ['view'],
    settings:  ['view', 'update'],
  },
  'Safety Officer': {
    dashboard:   ['view'],
<<<<<<< HEAD
    vehicles:    ['view'],
    drivers:     ['view'],
    maintenance: ['view', 'create'],
    fuel:        ['view'],
    analytics:   ['view', 'export'],
    documents:   ['view'],
=======
    drivers:     ['view', 'update'],
    analytics:   ['view', 'export'],
    documents:   ['view', 'create', 'update', 'delete'],
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
    settings:    ['view', 'update'],
  },
  'Financial Analyst': {
    dashboard: ['view'],
<<<<<<< HEAD
    vehicles:  ['view'],
    drivers:   ['view'],
=======
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
    fuel:      ['view', 'create'],
    expenses:  ['view', 'create', 'update', 'delete'],
    analytics: ['view', 'export'],
    settings:  ['view', 'update'],
  },
};

/**
 * Check if a role has permission to perform an action on a resource.
 */
export function hasPermission(
  role: UserRole,
  resource: Resource,
  action: Action,
): boolean {
  const allowed = PERMISSION_MATRIX[role]?.[resource];
  if (!allowed) return false;
  return allowed.includes(action);
}

/**
 * Get all allowed actions for a role on a resource.
 */
export function getAllowedActions(
  role: UserRole,
  resource: Resource,
): Action[] {
  return PERMISSION_MATRIX[role]?.[resource] ?? [];
}

/**
 * Check if a role has access to a resource (any action).
 */
export function canAccessResource(
  role: UserRole,
  resource: Resource,
): boolean {
  const allowed = PERMISSION_MATRIX[role]?.[resource];
  return !!allowed && allowed.length > 0;
}
