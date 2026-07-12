'use client';

<<<<<<< HEAD
// ==============================================
// TransitOps — Layout: Platform Wrapper
// ==============================================
// Wraps authenticated pages with the Sidebar and Header.

import { ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAuthStore } from '@/store/auth.store';
import { AuthGuard } from '@/features/authentication/components/auth-guard';
=======
import { ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAuthStore } from '@/store/authStore';
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de

interface PlatformLayoutProps {
  children: ReactNode;
}

export function PlatformLayout({ children }: PlatformLayoutProps) {
<<<<<<< HEAD
  const user = useAuthStore((state) => state.user);

  // If there's no user, AuthGuard will handle the redirect, 
  // but we provide fallbacks to prevent render errors in the split second before redirect.
  const role = user?.role ?? 'Driver';
  const userName = user?.email.split('@')[0] ?? 'User';
  const userEmail = user?.email ?? '';

  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full bg-muted/40">
        {/* Desktop Sidebar */}
        <div className="hidden border-r md:block md:w-64 lg:w-72">
          <Sidebar role={role} />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header 
            role={role} 
            userName={userName} 
            userEmail={userEmail} 
          />
=======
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
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
<<<<<<< HEAD
    </AuthGuard>
=======
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
  );
}
