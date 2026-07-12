<<<<<<< HEAD
// ==============================================
// TransitOps — Dashboard Route Group Layout
// ==============================================

import { PlatformLayout } from '@/components/layout/platform-layout';
import type { ReactNode } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <PlatformLayout>{children}</PlatformLayout>;
=======
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { Loader2 } from 'lucide-react';
import { NAVIGATION } from '@/constants/navigation';

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }

      // Check URL-level RBAC authorization
      const baseRoute = '/' + pathname.split('/')[1]; // e.g., '/analytics' from '/analytics/export'
      
      // Allow unrestricted platform routes like profile
      if (baseRoute === '/profile' || baseRoute === '/') return;

      const navItem = NAVIGATION.find((item) => item.href === baseRoute);
      
      // If route exists in navigation but user's role is not allowed, block access
      if (navItem && !navItem.roles.includes(user.role)) {
        router.push('/dashboard');
      }
    }
  }, [mounted, isAuthenticated, user, pathname, router]);

  // Show loading skeleton/spinner while checking auth
  if (!mounted || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col shrink-0 border-r border-border bg-card">
        <Sidebar role={user.role} />
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <Header role={user.role} user={user} />

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
>>>>>>> c303fd5eb412d499f8faa94ef6d62133191734de
}
