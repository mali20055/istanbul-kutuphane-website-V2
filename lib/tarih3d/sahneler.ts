// Sahne kaydı: kimlikten sahne tanımına. Yeni dönem eklemek = burada bir satır + kendi veri klasörü (Faz 11–13).
import type { SahneTanim } from './sahne';
import { SAHNE_1453 } from './sahne1453';

export const SAHNELER: Record<string, SahneTanim> = {
  '1453': SAHNE_1453,
};

export function sahneAl(id: string): SahneTanim {
  const s = SAHNELER[id];
  if (!s) throw new Error(`sahne yok: ${id}`);
  return s;
}
