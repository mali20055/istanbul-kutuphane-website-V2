// Sahneye özel olaylar: yükselen taht, gülle, çöken kubbe… Her modül `(s) => ({ kur, an, kare, birak })` verir.
import type { SahneOrnek } from '../sahne';
export interface OzelSahne {
  kur?: () => void;
  /** Belgeseldeki an değişti. */
  an?: (an: string) => void;
  kare?: (dt: number, t: number) => void;
  birak?: () => void;
}
export type OzelKur = (s: SahneOrnek) => OzelSahne;
export const OZEL: Record<string, () => Promise<{ default: OzelKur }>> = {
  // sahne-id: () => import('./sahne-id'),
  'ayasofya-537': () => import('./ayasofya-537'),
  'rum-atesi': () => import('./rum-atesi'),
  'kara-surlari-447': () => import('./kara-surlari-447'),
  hipodrom: () => import('./hipodrom'),
  'dikilitas-390': () => import('./dikilitas-390'),
  'yenikapi-koyu': () => import('./yenikapi-koyu'),
  'karadan-gemiler': () => import('./karadan-gemiler'),
  'tunel-1875': () => import('./tunel-1875'),
  'vaka-i-hayriye': () => import('./vaka-i-hayriye'),
  'lagim-savasi': () => import('./lagim-savasi'),
  'veba-542': () => import('./veba-542'),
  'aforoz-1054': () => import('./aforoz-1054'),
};
