// ==============================================
// TransitOps — Hook: useMediaQuery
// ==============================================

import { useState, useEffect } from 'react';

/**
 * Track a CSS media query match.
 * Returns true when the media query matches.
 *
 * Usage:
 *   const isMobile = useMediaQuery('(max-width: 767px)');
 *   const isDesktop = useMediaQuery('(min-width: 1280px)');
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
