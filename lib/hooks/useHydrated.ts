'use client';
// Sunucuda ve hidrasyon çiziminde false, sonra true. Tarayıcıya özgü bir değeri (saat, depolama, cihaz)
// ilk çizimde okumamak için: sunucu çizimiyle uyuşmazlık olmaz, değer hidrasyondan hemen sonra gelir (H16).
// İstemcide sonradan takılan bileşende (sayfa geçişi) ilk çizimden itibaren true.
import { useSyncExternalStore } from 'react';

const noop = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
