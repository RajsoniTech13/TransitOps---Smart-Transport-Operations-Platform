'use client';

import { ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAuthStore } from '@/store/authStore';

interface PlatformLayoutProps {
  children: ReactNode;
}

export function PlatformLayout({ children }: PlatformLayoutProps) {
  const { user } = useAuthStore();

  const role = user?.role ?? 'Driver';
  const fallbackUser = user || {
    id: 'fallback',
    name: 'User',
    email: 'user@transitops.com',
    role: 'Driver' as const,
    createdAt: new Date().toISOString(),
  };

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      {/* Desktop Sidebar */}
      <div className="hidden border-r md:block md:w-64 lg:w-72">
        <Sidebar role={role} />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header role={role} user={fallbackUser} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
