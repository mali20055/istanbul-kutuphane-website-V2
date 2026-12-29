// Yürünür alan ızgarası: kur.py sahnenin gerçek yüzeylerinden çıkarır (cm, 65535 = kapalı).
import type { SahneVeri } from './tipler';
export class YuruIzgara {
  constructor(
    private o: NonNullable<SahneVeri['yuru']>,
    private v: Uint16Array,
  ) {}
  private h(i: number, j: number): number | null {
    if (i < 0 || j < 0 || i >= this.o.en || j >= this.o.boy) return null;
    const q = this.v[j * this.o.en + i]!;
    return q === 65535 ? null : this.o.taban + q / 100;
  }
  /** Yürünecek yüzeyin yüksekliği; kapalıysa null. */
  y(x: number, z: number): number | null {
    const a = (x - this.o.x0) / this.o.adim;
    const b = (z - this.o.z0) / this.o.adim;
    const i = Math.floor(a);
    const j = Math.floor(b);
    const u = a - i;
    const w = b - j;
    const m = this.h(Math.round(a), Math.round(b));
    if (m === null) return null;
    const q = [this.h(i, j), this.h(i + 1, j), this.h(i, j + 1), this.h(i + 1, j + 1)].map((v) => (v === null || Math.abs(v - m) > 0.5 ? m : v)) as number[];
    return (q[0]! * (1 - u) + q[1]! * u) * (1 - w) + (q[2]! * (1 - u) + q[3]! * u) * w;
  }
}
