'use client';
// Hareket yardımcıları (MOTION.md §3, §6): token'lar, azaltılmış hareket, oturumda bir kez törenler.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useSettings } from '@/lib/settings';
import { useHydrated } from '@/lib/hooks/useHydrated';
import { ceremonyFlag } from './intro';

export const DUR = { instant: 0.08, fast: 0.14, base: 0.22, slow: 0.36, deliberate: 0.6, ceremony: 1.2 } as const;
export const EASE = {
  quill: [0.22, 1, 0.36, 1],
  silk: [0.65, 0, 0.35, 1],
  ink: [0.16, 1, 0.3, 1],
  press: [0.4, 0, 0.2, 1],
} as const;
export const SPRING = {
  leaf: { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 },
  tome: { type: 'spring', stiffness: 220, damping: 28, mass: 1.2 },
} as const;

const mq = () => (typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)'));

function subscribe(cb: () => void) {
  const m = mq();
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
}

/** Sistem ayarı VEYA uygulama içi "Animasyonları azalt". */
export function useReducedMotion(): boolean {
  const { reduceMotion } = useSettings();
  const system = useSyncExternalStore(subscribe, () => !!mq()?.matches, () => false);
  return reduceMotion || system;
}

const FINE = '(hover: hover) and (pointer: fine)';
function subscribeFine(cb: () => void) {
  const m = window.matchMedia(FINE);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

/** İnce işaretçi + hover destekli cihaz (fare). Dokunmatikte hover efekti yok (DESIGN.md §9). */
export function useFinePointer(): boolean {
  return useSyncExternalStore(subscribeFine, () => window.matchMedia(FINE).matches, () => false);
}

/** Düşük güçlü cihaz sezgisi (MOTION.md §7). */
export function isLowPower(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

const decided = new Map<string, boolean>();
const consumed = new Set<string>();

/**
 * Tören animasyonları oturum başına bir kez (MOTION.md §1.3). Bu oturumda ilk kez görülüyorsa true.
 * Sunucuda çizilen sayfada (H16) ilk yüklemenin kararını boyamadan önce satır içi betik verir
 * (lib/motion/intro.ts, <html data-intro>); burada o karar okunur. Hidrasyon çiziminde daima false döner
 * (sunucu çizimiyle aynı), hemen ardından asıl karar gelir. StrictMode'daki çift çağrıda aynı karar döner;
 * sonraki takmalarda (geri dönüşte) false.
 */
export function useCeremony(key: string): boolean {
  const hydrated = useHydrated();
  const [play] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (consumed.has(key)) return false;
    if (!decided.has(key)) {
      let first = false;
      if (document.documentElement.dataset.intro === key) {
        first = true; // betik karar verdi, oturum bayrağını da o yazdı
      } else {
        const k = ceremonyFlag(key);
        try {
          first = !sessionStorage.getItem(k);
          sessionStorage.setItem(k, '1');
        } catch {
          first = false;
        }
      }
      decided.set(key, first);
    }
    return decided.get(key)!;
  });
  useEffect(() => {
    consumed.add(key);
  }, [key]);
  return hydrated && play;
}
