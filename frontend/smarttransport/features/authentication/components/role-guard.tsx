'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePermissions } from '../hooks/use-permissions';
import type { Resource, Action } from '@/constants/rbac';
import { EmptyState } from '@/components/shared/empty-state';
import { ShieldAlert } from 'lucide-react';

interface RoleGuardProps {
  children: ReactNode;
  resource: Resource;
  action?: Action;
  fallback?: ReactNode;
}

export function RoleGuard({ 
  children, 
  resource, 
  action = 'view',
  fallback 
}: RoleGuardProps) {
  const { can, role } = usePermissions();
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const hasAccess = can(action, resource);

  if (!hasAccess) {
    if (fallback) return <>{fallback}</>;
    
    return (
      <div className="flex h-[calc(100vh-12rem)] w-full items-center justify-center">
        <EmptyState
          icon={ShieldAlert}
          title="Access Restricted"
          description={`Your role (${role}) does not have permission to ${action} ${resource}.`}
          action={{
            label: 'Return to Dashboard',
            onClick: () => router.push('/')
          }}
        />
      </div>
    );
  }

  return <>{children}</>;
}
