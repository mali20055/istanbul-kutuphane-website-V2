// Canlı sahnenin sayfayla paylaşılan durumu: motor hazır mı, “İçeri gir” açık mı. three yüklemez (belgeselin ilk paketinde).
import { useSyncExternalStore } from 'react';
import type { Seviye } from '@/components/tarih3d/kalite';
import type { SahneMotoru } from './motor';

export interface SahneDurumu {
  /** Gezilen an (sahne kimliği ve an kimliği); kapalıyken null. */
  gez: { id: string; an: string } | null;
  /** Gezinti açılırken motor ve sahne hazır olunca dolar. */
  motor: SahneMotoru | null;
  hata: boolean;
}
const BAS: SahneDurumu = { gez: null, motor: null, hata: false };
let d = BAS;
const dinleyen = new Set<() => void>();
const yay = (n: Partial<SahneDurumu>) => {
  d = { ...d, ...n };
  dinleyen.forEach((f) => f());
};
const abone = (f: () => void) => {
  dinleyen.add(f);
  return () => void dinleyen.delete(f);
};
export const sahneDurum = {
  oku: () => d,
  iceri: (id: string, an: string) => yay({ gez: { id, an }, motor: null, hata: false }),
  hazir: (motor: SahneMotoru) => d.gez && yay({ motor }),
  /** Motor yeniden kuruluyor: istek durur, sahne yine açılır. */
  bekle: () => d.gez && yay({ motor: null, hata: false }),
  hata: () => d.gez && yay({ hata: true }),
  cik: () => d.gez && yay(BAS),
};
export const useSahneDurum = () =>
  useSyncExternalStore(
    abone,
    () => d,
    () => BAS,
  );
/** Tarayıcı WebGL2 açabiliyor mu (denenen bağlam hemen bırakılır); açabiliyorsa ekran kartının adı. */
let kart: string | null = null;
export function webglVar(): boolean {
  if (kart !== null) return true;
  try {
    const g = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
    if (!g) return false;
    const e = g.getExtension('WEBGL_debug_renderer_info');
    kart = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) ?? '');
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
const SIRA: Seviye[] = ['hafif', 'dengeli', 'yuksek'];
/** Ekran kartının kaldırabileceği en yüksek düzey: işlemcinin içindeki kartlar Yüksek'e zorlanmaz. */
export function kartTavani(ad: string): Seviye {
  if (/swiftshader|basic render|llvmpipe|software|\bHD Graphics\b/i.test(ad)) return 'hafif';
  if (/intel/i.test(ad) && !/\barc\b/i.test(ad)) return 'dengeli';
  if (/radeon(\(tm\))?\s+(vega|graphics|\d{3}m\b)/i.test(ad)) return 'dengeli';
  return 'yuksek';
}
/** Bu cihazda ekran kartının daha önce düşürdüğü düzeyin bir altı. */
const ANAHTAR = 'kitaplik:tarih-sahne-tavan';
const tavanOku = (): Seviye => {
  try {
    const v = localStorage.getItem(ANAHTAR) as Seviye | null;
    return v && SIRA.includes(v) ? v : 'yuksek';
  } catch {
    return 'yuksek';
  }
};
/** İstenen düzey, kartın ve geçmişin izin verdiği kadar. */
export const sahneSeviyesi = (istenen: Seviye, elle: boolean): Seviye => SIRA[Math.min(SIRA.indexOf(istenen), SIRA.indexOf(tavanOku()), elle ? 2 : SIRA.indexOf(kartTavani(kart ?? '')))]!;
/** Kart çizimi düşürdü: bir alt düzeye in ve hatırla; inecek yer yoksa null. */
export function dusur(s: Seviye): Seviye | null {
  const y = SIRA[SIRA.indexOf(s) - 1] ?? null;
  try {
    if (y) localStorage.setItem(ANAHTAR, y);
  } catch {}
  return y;
}
