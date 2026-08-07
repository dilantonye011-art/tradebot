'use client';

import { useEffect, useState } from 'react';

// Hook custom : retarde la mise à jour d'une valeur (utile pour la barre
// de recherche de cryptos avec autocomplétion, évite un appel API par frappe)
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
