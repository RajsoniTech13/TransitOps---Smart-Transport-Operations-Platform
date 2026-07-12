// ==============================================
// TransitOps — Hook: useMounted
// ==============================================

import { useState, useEffect } from 'react';

/**
 * Track whether the component has mounted.
 * Useful for avoiding hydration mismatches in Next.js
 * when rendering client-only content (e.g., theme-dependent UI).
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
}
