// Artçı sarsıntı: yer titrer, kırık duvardan taş ve toz dökülür, güvercinler havalanır, yığındakiler geri çekilir. İki sahne aynı düzeni kullanır.
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';
import type { Yap } from '../tipler';
import type { OzelSahne } from './index';

type Kisi = Kalabalik['kisiler'][number];
export interface ArtciAyar {
  /** İlk sarsıntının ve tekrarının zamanı (sn), şiddeti. */
  ilk: number;
  tur: number;
  siddet: number;
  /** Taşların koptuğu ve düştüğü yer: [x, y, z, xSon, ySon, zSon]. */
  taslar: [number, number, number, number, number, number][];
  /** Sarsıntıda işini bırakıp geri çekilenler: ad, kaçılan nokta, kaç metre, dönünce yaptığı iş. */
  kacan: { ad: string; uzak: [number, number]; m: number; is: Yap }[];
  /** Olduğu yerde çömelenler. */
  comelen: { ad: string; is: Yap }[];
}
const G = 9.8;
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function artci(s: SahneOrnek, A: ArtciAyar): OzelSahne {
  const K = s.kisi;
  const hava = (ad: string, v: number) => {
    for (const o of s.hava?.ogeler ?? []) if (o.ad === ad) o.guc(v);
  };
  const tas = s.hareketli.get('tas') ?? [];
  const kus = (K?.gruplar.get('guvercin')?.kisiler ?? []).map((q) => ({ q, x: q.x, y: q.y, z: q.z, hr: q.hr }));
  const kacan = A.kacan.map((g) => ({
    ...g,
    kisi: (K?.gruplar.get(g.ad)?.kisiler ?? []).map((q: Kisi, i) => {
      const dx = q.x - g.uzak[0];
      const dz = q.z - g.uzak[1];
      const L = Math.hypot(dx, dz) || 1;
      const m = g.m * (0.75 + 0.5 * ((i * 0.618) % 1));
      return { q, x: q.x, z: q.z, hr: q.hr, dx: (dx / L) * m, dz: (dz / L) * m, kac: Math.atan2(dx, dz), ev: 0, gec: (i * 0.37) % 0.7 };
    }),
  }));
  const comelen = A.comelen.map((g) => ({ ...g, kisi: K?.gruplar.get(g.ad)?.kisiler ?? [], ev: 0 }));
  let tur = -1;
  let vuruldu = 0;

  const kisiler = (c: number) => {
    for (const g of kacan)
      for (const p of g.kisi) {
        const a = c - p.gec;
        // 0 işinde · 1 kaçar · 2 dönüp bakar · 3 geri yürür
        const ev = a < 0.3 ? 0 : a < 1.9 ? 1 : a < 8.5 ? 2 : a < 8.5 + g.m / 0.9 ? 3 : 0;
        const f = ev === 0 ? 0 : ev === 1 ? yum(a, 0.3, 1.9) : ev === 2 ? 1 : 1 - (a - 8.5) / (g.m / 0.9);
        p.q.x = p.x + p.dx * f;
        p.q.z = p.z + p.dz * f;
        p.q.hr = ev === 1 ? p.kac : p.hr;
        if (ev !== p.ev) {
          p.ev = ev;
          K?.hareket(p.q, ev === 1 ? 'kos' : ev === 2 ? 'dur' : ev === 3 ? 'yuru' : g.is, 0.3);
        }
      }
    for (const g of comelen) {
      const ev = c > 0.25 && c < 5.2 ? 1 : 0;
      if (ev === g.ev) continue;
      g.ev = ev;
      g.kisi.forEach((q, i) => K?.hareket(q, ev ? 'egil' : g.is, 0.35, (i * 0.31) % 0.5));
    }
    // Güvercinler: sıçrayıp uzaklaşır, sonra teker teker aynı yere konar
    kus.forEach((p, i) => {
      const a = c - 0.05 - (i % 5) * 0.07;
      const yon = (i * 2.4) % 6.28;
      const don = 13 + (i % 7) * 0.6;
      const u = a < 0 ? 0 : a < don ? Math.min(1, a / 2.4) : Math.max(0, 1 - (a - don) / 2.2);
      p.q.x = p.x + Math.sin(yon) * 9 * u;
      p.q.z = p.z + Math.cos(yon) * 6 * u - 5 * u;
      p.q.y = p.y + 15 * u * (0.5 + 0.5 * u) - (u >= 1 ? 40 : 0);
      p.q.hr = u > 0.01 ? (a < don ? yon : yon + Math.PI) : p.hr;
    });
  };

  return {
    kur() {
      for (const o of tas) o.kok.visible = false;
    },
    kare(_dt, t) {
      const n = Math.floor((t - A.ilk) / A.tur);
      const c = t < A.ilk ? -1 : (t - A.ilk) % A.tur; // sarsıntıdan bu yana geçen süre
      if (n !== tur) {
        tur = n;
        vuruldu = 0;
        if (n >= 0) s.ses?.patla(0.35);
      }
      // İki dalga: önce hafif, sonra sert
      if (c >= 0 && c < 2.6) s.sarsinti = Math.max(s.sarsinti, A.siddet * (c < 0.6 ? 0.45 : c < 1.7 ? 1 : 0.5));
      const v = c < 0 ? 0 : yum(c, 0.2, 1.3);
      hava('artci', v * (1 - yum(c, 4, 9)));
      hava('artci-yer', c < 0 ? 0 : yum(c, 1.4, 3) * (1 - yum(c, 7, 14)));
      hava('ucan', c < 0 ? 0 : yum(c, 1.2, 2.2) * (1 - yum(c, 12, 14)));
      kisiler(c < 0 ? 99 : c);
      tas.forEach((o, i) => {
        const y = A.taslar[i % A.taslar.length]!;
        const a = c - 0.45 - ((i * 0.618) % 1) * 2.1;
        if (c < 0 || a < 0 || c > A.tur - 1.5) {
          o.kok.visible = false;
          return;
        }
        o.kok.visible = true;
        const td = Math.sqrt((2 * (y[1] - y[4])) / G);
        const yol = Math.min(1, a / td);
        const sek = Math.max(0, a - td);
        const ileri = 1 - Math.exp(-sek * 2.4);
        const h = a < td ? y[1] - (G / 2) * a * a : y[4] + 0.55 * Math.abs(Math.sin(sek * 6.5)) * Math.exp(-sek * 2.6);
        o.kok.position.set(y[0] + (y[3] - y[0]) * yol + (y[3] - y[0]) * 0.35 * ileri, h, y[2] + (y[5] - y[2]) * yol + 1.1 * ileri);
        const w = Math.min(a, td) * 4.2 + 2.6 * ileri;
        o.kok.rotation.set(w, i * 1.7 + w * 0.3, w * 0.55);
        if (a > td && vuruldu < i + 1) {
          vuruldu = i + 1;
          if (c < 6) s.sarsinti = Math.max(s.sarsinti, A.siddet * 0.3);
        }
      });
    },
  };
}
export default (s: SahneOrnek): OzelSahne =>
  artci(s, {
    ilk: 9,
    tur: 30,
    siddet: 0.55,
    taslar: [
      [6.2, 19, -7.2, 6.8, 2.2, 1.5],
      [8.6, 17, -7, 9.6, 2.7, 3.4],
      [4.4, 24, -7, 4.8, 1.0, 0.6],
      [11.4, 14, -6.2, 12, 2.5, 3.8],
      [14.6, 11.5, -5.6, 15.2, 2.2, 1.8],
      [3.2, 27, -7, 2.8, 0.7, 1.9],
      [7.4, 18, -7, 7.6, 2.6, 4.4],
      [9.8, 15.4, -6.6, 11.2, 2.8, 5],
      [12.8, 13, -6, 13.4, 2.0, 5.6],
    ],
    kacan: [
      { ad: 'kazan', uzak: [11, 1], m: 3.2, is: 'vur' },
      { ad: 'ayiklayan', uzak: [11, 1], m: 2.6, is: 'egil' },
      { ad: 'kurekci', uzak: [8, 2], m: 2.4, is: 'is' },
      { ad: 'dulger', uzak: [-8, -2], m: 2.2, is: 'vur' },
    ],
    comelen: [
      { ad: 'mimar', is: 'nisan' },
      { ad: 'heyet', is: 'dur' },
      { ad: 'heyet2', is: 'is' },
      { ad: 'heyet3', is: 'dur' },
      { ad: 'softalar', is: 'dua' },
      { ad: 'seyreden', is: 'dur' },
      { ad: 'seyreden2', is: 'dur' },
      { ad: 'seyreden3', is: 'dur' },
      { ad: 'seyreden4', is: 'dur' },
    ],
  });
