// Sahneye özel olaylar: yükselen taht, gülle, çöken kubbe… Her modül `(s) => ({ kur, an, kare, birak })` verir.
import type { WebGLRenderer } from 'three';
import type { SahneOrnek } from '../sahne';
export interface OzelSahne {
  /** Uzun işi olan sahne üreteç döndürür; her `yield` kareye ara verilebilecek yerdir. */
  kur?: () => void | Generator<unknown>;
  /** Belgeseldeki an değişti. */
  an?: (an: string) => void;
  kare?: (dt: number, t: number) => void;
  birak?: () => void;
  /** `Plan.izle` adının o anki yeri ve yönü (radyan; 0: +Z). */
  izlenen?: (ad: string) => { x: number; z: number; yon: number } | null;
}
export type OzelKur = (s: SahneOrnek) => OzelSahne;
/** hazir: modülün kullandığı ortak dokular, kurulumdan önce dilim dilim üretilir */
export const OZEL: Record<string, () => Promise<{ default: OzelKur; hazir?: (r: WebGLRenderer) => Generator<unknown, void> }>> = {
  // sahne-id: () => import('./sahne-id'),
  'ayasofya-537': () => import('./ayasofya-537'),
  'rum-atesi': () => import('./rum-atesi'),
  'kara-surlari-447': () => import('./kara-surlari-447'),
  hipodrom: () => import('./hipodrom'),
  'dikilitas-390': () => import('./dikilitas-390'),
  'yenikapi-koyu': () => import('./yenikapi-koyu'),
  'halic-zinciri': () => import('./halic-zinciri'),
  'karadan-gemiler': () => import('./karadan-gemiler'),
  'severus-kusatmasi': () => import('./severus-kusatmasi'),
  'galata-koprusu': () => import('./galata-koprusu'),
  'tunel-1875': () => import('./tunel-1875'),
  'vaka-i-hayriye': () => import('./vaka-i-hayriye'),
  'orient-express': () => import('./orient-express'),
  'rumeli-hisari': () => import('./rumeli-hisari'),
  'selimiye-hastanesi': () => import('./selimiye-hastanesi'),
  nika: () => import('./nika'),
  'lagim-savasi': () => import('./lagim-savasi'),
  'veba-542': () => import('./veba-542'),
  'son-saldiri': () => import('./son-saldiri'),
  'hacli-1204': () => import('./hacli-1204'),
  'atlar-1204': () => import('./atlar-1204'),
  'aforoz-1054': () => import('./aforoz-1054'),
  'theodosius-limani': () => import('./theodosius-limani'),
  'pantokrator-hastanesi': () => import('./pantokrator-hastanesi'),
  runler: () => import('./runler'),
  'senlik-1582': () => import('./senlik-1582'),
  'deprem-1766': () => import('./deprem-1766'),
  'deprem-1509': () => import('./deprem-1509'),
  magnaura: () => import('./magnaura'),
  'kahvehane-1555': () => import('./kahvehane-1555'),
  'suleymaniye-santiye': () => import('./suleymaniye-santiye'),
  'kariye-1320': () => import('./kariye-1320'),
  rasathane: () => import('./rasathane'),
  'pers-koprusu': () => import('./pers-koprusu'),
};
