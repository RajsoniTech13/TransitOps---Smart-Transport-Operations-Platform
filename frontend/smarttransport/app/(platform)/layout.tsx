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
}
