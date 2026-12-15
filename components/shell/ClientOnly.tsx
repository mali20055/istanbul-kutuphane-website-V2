'use client';
// Uygulama kabuğu yalnız tarayıcıda çizilir (K-26). Sayfalar eskiden AuthGate arkasında olduğu için zaten
// istemcide çiziliyordu; tören animasyonları (sessionStorage), ayarlar (localStorage) ve veri tarayıcıdan gelir.
// Sunucu çizimiyle uyuşmazlık (hydration hatası) olmasın diye ilk karede sakin bir yükleme ekranı gösterilir.
import { useSyncExternalStore, type ReactNode } from 'react';
import { Semse } from '@/components/ornament/Semse';

const noop = () => () => {};

/**
 * `fallback` verilirse sunucuda ve ilk karede o çizilir (ör. null: yalnız tarayıcıda anlamlı şeritler, pencereler).
 * Verilmezse sakin yükleme ekranı.
 */
export function ClientOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  if (!mounted) {
    if (fallback !== undefined) return <>{fallback}</>;
    return (
      <div className="grid min-h-dvh place-items-center bg-bg" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-5 text-ink-2">
          <Semse className="h-10 w-10 animate-spin text-gold [animation-duration:2.4s] motion-reduce:animate-none" />
          {/* Ana sayfa açılışının kaşıyla aynı: iki ince varak çizgisi arasında Roma harfleri */}
          <span className="flex items-center gap-3 font-caps text-[12px] font-semibold tracking-[.3em] text-gold">
            <span className="h-px w-8 bg-gold/50" aria-hidden />
            <span aria-hidden>KİTAPLIK AÇILIYOR</span>
            <span className="sr-only">Kitaplık açılıyor…</span>
            <span className="h-px w-8 bg-gold/50" aria-hidden />
          </span>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
