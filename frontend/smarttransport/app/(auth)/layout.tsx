// ==============================================
// TransitOps — Auth Route Group Layout
// ==============================================

import { AuthLayout } from '@/components/layout/auth-layout';
import type { ReactNode } from 'react';

export default function AuthenticationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AuthLayout>{children}</AuthLayout>;
}
