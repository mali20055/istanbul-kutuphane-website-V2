// Justinianus vebası (542): örtülü sedyeler onları taşıyan dört kişinin ellerinde gider; uzaklaşan mavnada kürekçiler ve dümenci durur.
import type { SahneOrnek } from '../sahne';
import type { OzelKur, OzelSahne } from './index';

const EL = 0.9; // sedye kollarının yerden yüksekliği
const AYAK = 0.22; // modelde kolun kendi tabanından yüksekliği
/** Giden mavnadaki yerler: x, z (baş +Z), yön (radyan) */
const YER: [number, number, number][] = [
  [-0.95, 3.75, Math.PI],
  [0.95, 3.75, Math.PI],
  [0.35, -4.7, 0],
];

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  const sedyeler = () => s.hareketli.get('sedye') ?? [];
  return {
    kur() {
      const K = s.kisi;
      if (!K) return;
      for (let i = 0; i < 4; i++)
        K.gruplar.get(`tasiyan${i}`)?.kisiler.forEach((q, k) => {
          // Ağır yürüyüş, eller sedyenin kolunda: iki hareketin karışımı
          K.hareket(q, 'tut', 0.01);
          K.hareket(q, 'yuru', 0.01);
          q.kar = 0.5;
          q.karHiz = 0;
          q.klip[3] = k * 0.41 + i * 0.7;
          q.olcek = 1;
        });
      K.gruplar.get('kurekci')?.yap('cek', { kim: (i) => i < 2 });
    },
    kare(_dt: number, t: number) {
      const K = s.kisi;
      if (!K) return;
      const L = sedyeler();
      for (let i = 0; i < L.length; i++) {
        const g = K.gruplar.get(`tasiyan${i}`)?.kisiler;
        const o = L[i]!.kok;
        if (!g || g.length < 4) {
          o.visible = false;
          continue;
        }
        const ax = (g[0]!.x + g[1]!.x) / 2;
        const az = (g[0]!.z + g[1]!.z) / 2;
        const bx = (g[2]!.x + g[3]!.x) / 2;
        const bz = (g[2]!.z + g[3]!.z) / 2;
        const u = Math.hypot(bx - ax, bz - az);
        o.visible = u < 4 && u > 0.5; // yolun başına dönerken gizlenir
        if (!o.visible) continue;
        o.position.set((ax + bx) / 2, (g[0]!.y + g[2]!.y) / 2 + EL - AYAK + 0.012 * Math.sin(t * 3.1 + i * 2), (az + bz) / 2);
        o.rotation.y = Math.atan2(bx - ax, bz - az);
        o.rotation.z = 0.012 * Math.sin(t * 1.55 + i);
      }
      const m = s.hareketli.get('giden')?.[0]?.kok;
      const kr = K.gruplar.get('kurekci')?.kisiler;
      if (m && kr) {
        const c = Math.cos(m.rotation.y);
        const n = Math.sin(m.rotation.y);
        for (let i = 0; i < kr.length; i++) {
          const y = YER[i % YER.length]!;
          const q = kr[i]!;
          q.x = m.position.x + c * y[0] + n * y[1];
          q.z = m.position.z - n * y[0] + c * y[1];
          q.y = m.position.y + 0.14 - Math.sin(m.rotation.x) * y[1];
          q.r = q.hr = m.rotation.y + y[2];
        }
      }
    },
  };
};
export default kur;
