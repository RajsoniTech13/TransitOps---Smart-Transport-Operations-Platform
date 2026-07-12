'use client';

// ==============================================
// TransitOps — Theme Provider
// ==============================================
// Wraps next-themes for dark mode support.
// This component must be a client component because it manages
// browser-side theme state (localStorage, class toggling).

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ComponentProps } from 'react';

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
