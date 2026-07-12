// ==============================================
// TransitOps — Hook: useDebounce
// ==============================================

import { useState, useEffect } from 'react';

/**
 * Debounce a value by a specified delay.
 * Useful for search inputs — waits until the user stops typing.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(handler);
  }, [value, delayMs]);

  return debouncedValue;
}
