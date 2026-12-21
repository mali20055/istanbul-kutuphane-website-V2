// Belgeselde kanıt katmanının durumu (Faz 14, K-75): düğme oynatma çubuğunda (Film), boya 3B makette
// (BelgeselMaket). Düğme yalnız 3B maket görünürken çıkar. Bu dosya three yüklemez: belgeselin ilk paketinde.
import { useSyncExternalStore } from 'react';

export type KanitDurumu = { acik: boolean; gorunur: boolean };

const BAS: KanitDurumu = { acik: false, gorunur: false };
let d: KanitDurumu = BAS;
const dinleyen = new Set<() => void>();

function yay(n: KanitDurumu) {
  if (n.acik === d.acik && n.gorunur === d.gorunur) return;
  d = n;
  dinleyen.forEach((f) => f());
}

function abone(f: () => void) {
  dinleyen.add(f);
  return () => {
    dinleyen.delete(f);
  };
}

export const kanitDurum = {
  oku: () => d,
  degis: () => yay({ ...d, acik: !d.acik }),
  /** Makette 3B an görünüyor mu (düğme ve K kısayolu yalnız o zaman). */
  gorunur: (v: boolean) => yay({ ...d, gorunur: v }),
};

export function useKanitDurum(): KanitDurumu {
  return useSyncExternalStore(abone, () => d, () => BAS);
}
