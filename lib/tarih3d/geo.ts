// /tarih 3B sahnelerinin ortak koordinat sistemi (K-59). Python eşi: scripts/tarih3d/ortak.py (aynı sayılar;
// birim test public/tarih3d/1453/arazi.json ile karşılaştırır).
// Yerel düzlem: kutunun ortası başlangıç, x doğuya, z güneye, y yukarı; birim metre. Eşdikdörtgen izdüşüm.

export const BOX = { lon0: 28.895, lon1: 29.08, lat0: 40.975, lat1: 41.095 } as const;
const CLON = (BOX.lon0 + BOX.lon1) / 2;
const CLAT = (BOX.lat0 + BOX.lat1) / 2;
/** Metre / derece boylam (kutunun ortasındaki enlemde). */
export const MX = 111320 * Math.cos((CLAT * Math.PI) / 180);
/** Metre / derece enlem (41° civarı). */
export const MZ = 111_045;
/** Kutunun eni (doğu-batı) ve boyu (kuzey-güney), metre. */
export const WORLD_W = (BOX.lon1 - BOX.lon0) * MX;
export const WORLD_H = (BOX.lat1 - BOX.lat0) * MZ;

export type XZ = readonly [number, number];

/** Enlem/boylamdan yerel düzleme. */
export function toXZ(lat: number, lon: number): XZ {
  return [(lon - CLON) * MX, -(lat - CLAT) * MZ];
}

/** Yerel düzlemden enlem/boylama. */
export function toLatLon(x: number, z: number): { lat: number; lon: number } {
  return { lat: CLAT - z / MZ, lon: CLON + x / MX };
}

/**
 * Yükselti ızgarası: köşeden köşeye `w × h` örnek (ilk ve son örnek kutunun kenarında), metre.
 * `arazi.png`'den okunur: h = (R·256 + G) / 20 − 100.
 */
export class Heightfield {
  constructor(
    readonly w: number,
    readonly h: number,
    readonly data: Float32Array,
  ) {}

  static decode(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number): Heightfield {
    const d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) d[i] = (rgba[i * 4] * 256 + rgba[i * 4 + 1]) / 20 - 100;
    return new Heightfield(w, h, d);
  }

  /** Örnek aralığı (metre). */
  get step(): number {
    return WORLD_W / (this.w - 1);
  }

  /** (x, z) noktasında çift doğrusal yükselti; kutu dışında kenar değeri. */
  at(x: number, z: number): number {
    const fx = Math.min(Math.max(((x + WORLD_W / 2) / WORLD_W) * (this.w - 1), 0), this.w - 1);
    const fz = Math.min(Math.max(((z + WORLD_H / 2) / WORLD_H) * (this.h - 1), 0), this.h - 1);
    const x0 = Math.min(Math.floor(fx), this.w - 2);
    const z0 = Math.min(Math.floor(fz), this.h - 2);
    const tx = fx - x0;
    const tz = fz - z0;
    const i = z0 * this.w + x0;
    const d = this.data;
    const a = d[i] * (1 - tx) + d[i + 1] * tx;
    const b = d[i + this.w] * (1 - tx) + d[i + this.w + 1] * tx;
    return a * (1 - tz) + b * tz;
  }

  /** Yaklaşık eğim (metre/metre), iki yönlü fark. */
  slope(x: number, z: number, r = 12): number {
    const gx = (this.at(x + r, z) - this.at(x - r, z)) / (2 * r);
    const gz = (this.at(x, z + r) - this.at(x, z - r)) / (2 * r);
    return Math.hypot(gx, gz);
  }
}

/** Çokgen içinde mi (çift-tek kuralı). */
export function inPolygon(x: number, z: number, poly: readonly (readonly number[])[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** Noktanın çoklu çizgiye uzaklığı (metre). */
export function distToLines(x: number, z: number, lines: readonly (readonly (readonly number[])[])[]): number {
  let best = Infinity;
  for (const l of lines) {
    for (let i = 0; i < l.length - 1; i++) {
      const ax = l[i][0];
      const az = l[i][1];
      const dx = l[i + 1][0] - ax;
      const dz = l[i + 1][1] - az;
      const L2 = dx * dx + dz * dz || 1e-9;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      const d = Math.hypot(x - ax - t * dx, z - az - t * dz);
      if (d < best) best = d;
    }
  }
  return best;
}

/** Tohumlu rastgele (mulberry32): aynı tohum, aynı şehir. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
