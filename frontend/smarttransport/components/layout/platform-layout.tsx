'use client';

import { ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAuthStore } from '@/store/auth.store';
import { AuthGuard } from '@/features/authentication/components/auth-guard';

interface PlatformLayoutProps {
  children: ReactNode;
}

export function PlatformLayout({ children }: PlatformLayoutProps) {
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? 'Driver';
  const userName = user?.email.split('@')[0] ?? 'User';
  const userEmail = user?.email ?? '';

  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full bg-muted/40">
        <div className="hidden border-r md:block md:w-64 lg:w-72">
          <Sidebar role={role} />
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          <Header role={role} userName={userName} userEmail={userEmail} />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
