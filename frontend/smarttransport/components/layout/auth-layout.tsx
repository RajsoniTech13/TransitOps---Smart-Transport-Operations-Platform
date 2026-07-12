'use client';

// ==============================================
// TransitOps — Layout: Auth Wrapper
// ==============================================
// Simple layout for login/registration pages without sidebar.

import { ReactNode } from 'react';
import { TransitOpsLogo } from './logo';
import { ThemeToggle } from './theme-toggle';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/40 p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <TransitOpsLogo className="size-12" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to TransitOps
          </h1>
          <p className="text-sm text-muted-foreground">
            Smart Transport Operations Platform
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
