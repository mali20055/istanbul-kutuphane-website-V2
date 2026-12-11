'use client';
import { useCallback, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
