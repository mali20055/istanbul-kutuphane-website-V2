'use client';
// Uygulama kabuğu yalnız tarayıcıda çizilir (K-26). Sayfalar eskiden AuthGate arkasında olduğu için zaten
// istemcide çiziliyordu; tören animasyonları (sessionStorage), ayarlar (localStorage) ve veri tarayıcıdan gelir.
// Sunucu çizimiyle uyuşmazlık (hydration hatası) olmasın diye ilk karede sakin bir yükleme ekranı gösterilir.
import { useSyncExternalStore, type ReactNode } from 'react';
import { Semse } from '@/components/ornament/Semse';

const noop = () => () => {};

export function ClientOnly({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  if (!mounted) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4 text-ink-2">
          <Semse className="h-10 w-10 animate-spin text-gold [animation-duration:2.4s] motion-reduce:animate-none" />
          <span className="font-serif text-[15px]">Kitaplık açılıyor…</span>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
