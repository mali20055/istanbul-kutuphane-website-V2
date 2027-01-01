// Altın gravür haritanın alanları ve sayı ızgaraları (K-88). Koordinatlar lib/tarih3d/geo.ts ile aynı düzlem:
// x doğu, z güney, y yukarı; metre. Veri: scripts/tarih/gravur/veri.py → public/tarih/gravur.
import { DataUtils } from 'three';
import { toXZ, WORLD_H, WORLD_W } from '@/lib/tarih3d/geo';

/** Yükseklik abartısı. */
export const VE = 1.55;

export interface Alan {
  /** Sol üst köşe (kuzeybatı) ve boy. */
  x0: number;
  z0: number;
  w: number;
  h: number;
  /** Izgara (sütun, satır). */
  n: number;
  m: number;
}
/** İç alan: yarımada, Haliç, Boğaz'ın güneyi (10 m). */
export const IC: Alan = { x0: -WORLD_W / 2, z0: -WORLD_H / 2, w: WORLD_W, h: WORLD_H, n: 1536, m: 1318 };
const [dx0, dz0] = toXZ(41.45, 28.45);
const [dx1, dz1] = toXZ(40.8, 29.65);
/** Dış alan: Çatalca'dan Şile'ye, Karadeniz'den Adalar'a (65 m). */
export const DIS: Alan = { x0: dx0, z0: dz0, w: dx1 - dx0, h: dz1 - dz0, n: 1536, m: 1106 };

export type Kiyi = 'k400' | 'k1470' | 'k2026';
/** Yılın kıyısı: limanın dolmadığı eski kıyı, 15. yüzyıl kıyısı, bugünkü dolgular. */
export const kiyiOf = (yil: number): Kiyi => (yil < 1100 ? 'k400' : yil < 1950 ? 'k1470' : 'k2026');

/** Yarım duyarlıklı sayı ızgarası: hem dokuya gider hem işlemcide okunur. */
export class Izgara {
  constructor(
    readonly a: Alan,
    readonly d: Uint16Array,
  ) {}
  oku(x: number, z: number): number {
    const { a, d } = this;
    const u = Math.min(a.n - 1.001, Math.max(0, ((x - a.x0) / a.w) * a.n - 0.5));
    const v = Math.min(a.m - 1.001, Math.max(0, ((z - a.z0) / a.h) * a.m - 0.5));
    const i = u | 0;
    const j = v | 0;
    const p = u - i;
    const q = v - j;
    const k = j * a.n + i;
    const f = DataUtils.fromHalfFloat;
    return (f(d[k]!) * (1 - p) + f(d[k + 1]!) * p) * (1 - q) + (f(d[k + a.n]!) * (1 - p) + f(d[k + a.n + 1]!) * p) * q;
  }
}
const yumusak = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Gölgelendiricideki `icte` ile aynı: iç alan kenarda dış alana yumuşakça döner. */
export const icte = (x: number, z: number) => 1 - yumusak(0.94, 0.998, Math.max(Math.abs(x) / (IC.w / 2), Math.abs(z) / (IC.h / 2)));
/** Abartılı yükselti (m). */
export function yukselti(ic: Izgara, dis: Izgara, x: number, z: number): number {
  const i = icte(x, z);
  return ((i > 0 ? ic.oku(x, z) * i : 0) + (i < 1 ? dis.oku(x, z) * (1 - i) : 0)) * VE;
}
