// Canlı sahnenin sayfayla paylaşılan durumu: motor hazır mı, “İçeri gir” açık mı. three yüklemez (belgeselin ilk paketinde).
import { useSyncExternalStore } from 'react';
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
  hata: () => d.gez && yay({ hata: true }),
  cik: () => d.gez && yay(BAS),
};
export const useSahneDurum = () =>
  useSyncExternalStore(
    abone,
    () => d,
    () => BAS,
  );
/** Tarayıcı WebGL2 açabiliyor mu (bir kez denenir, denenen bağlam hemen bırakılır). */
let webgl: boolean | null = null;
export function webglVar(): boolean {
  if (webgl === null) {
    try {
      const g = document.createElement('canvas').getContext('webgl2');
      webgl = !!g;
      g?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
