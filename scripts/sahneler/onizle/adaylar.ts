// Plan adayları: kalabalığın duran ve çalışan kişilerine yakın, önü açık kamera yerleri bulur (çarpışma hacminde ışınla sınanır).
// Seçimi insan gözü yapar: cek.mjs --aday 24 bunların küçük karelerini numaralı tek levhada verir.
import * as T from 'three';
import type { SahneMotoru } from '../../../components/tarih/sahne/motor';

export interface Aday { ad: string; p: [number, number, number]; b: [number, number, number]; a: number; puan: number }
const ILGI: Record<string, number> = { dovus: 3, nisan: 2.6, cek: 2.6, kurek: 2.6, vur: 2.6, dua: 2.4, egil: 2.3, tut: 2.2, is: 2.2, dus: 2, alkis: 1.9, yuru: 1.4, kos: 1.4, dur: 1 };
const y2 = (v: T.Vector3) => v.toArray().map((q) => Math.round(q * 100) / 100) as [number, number, number];

export async function adaylar(m: SahneMotoru, an: string, n: number): Promise<Aday[]> {
  const s = m.sahne!;
  s.hacimKur(an);
  const H = s.hacim!;
  while (!H.hazir) await new Promise((c) => setTimeout(c, 30));
  const K = s.kisi?.kisiler.filter((q) => q.gor) ?? [];
  const ana = s.v.cekim[an] ?? Object.values(s.v.cekim)[0]!;
  const D = ana.yol[Math.min(1, ana.yol.length - 1)]!;
  const goz = new T.Vector3(...D.p), bak = new T.Vector3(...D.b).sub(goz).normalize();
  const gunes = new T.Vector3(...s.v.gunes.yon).normalize();
  const t = new T.Vector3(), L: (Aday & { g: string; k: number })[] = [];
  const bos = (p: T.Vector3, r: number) => p.x > H.a.x0 && p.x < H.a.x1 && p.z > H.a.z0 && p.z < H.a.z1 && p.y < H.a.ust && H.itis(p.x, p.y, p.z, r, t) === Infinity;
  K.forEach((q, k) => {
    const boy = 1.68 * q.olcek, bas = new T.Vector3(q.x, q.y + boy * 0.9, q.z);
    const on = bas.clone().sub(goz), uz = on.length(), cos = on.normalize().dot(bak);
    for (const [ad, uzk, acilar, h, dy, a] of [
      ['yuz', 1.7, [28, -28], 1.52, -0.06, 30],
      ['orta', 2.9, [35, -35, 8], 1.45, -0.28, 34],
      ['grup', 5.2, [42, -42, 15, -15], 1.7, -0.5, 38],
      ['el', 1.5, [50, -50], 1.25, -0.62, 32],
    ] as const)
      for (const ac of acilar) {
        const f = q.r + (ac * Math.PI) / 180;
        const p = new T.Vector3(q.x + Math.sin(f) * uzk, q.y + h * q.olcek, q.z + Math.cos(f) * uzk);
        const b = bas.clone().add(new T.Vector3(0, dy, 0));
        if (!bos(p, 0.3)) continue;
        const y = b.clone().sub(p), d = y.length();
        y.divideScalar(d);
        if (H.isin(p, y, d - 0.45) < d - 0.5) continue;
        // Araya ya da merceğin dibine giren başka biri olmasın; kadrajda komşusu olsun
        let engel = false, komsu = 0;
        for (const o of K) {
          if (o === q) continue;
          const v = new T.Vector3(o.x - p.x, 0, o.z - p.z), e = v.length(), c = (v.x * y.x + v.z * y.z) / Math.max(e, 0.01);
          if (e < 0.75 || (e < d - 0.35 && c > 1 - 0.09 / Math.max(e, 0.5))) { engel = true; break; }
          if (e < 14 && c > 0.93) komsu++;
        }
        if (engel) continue;
        const yan = 1 - Math.abs(y.dot(gunes)) * 0.6;
        L.push({ g: q.grup.g.ad, k, ad: `${ad}:${q.grup.g.ad}:${q.yap}`, p: y2(p), b: y2(b), a, puan: (ILGI[q.yap] ?? 1) + Math.min(komsu, 5) * 0.22 + yan * 0.5 + (cos > 0.6 ? 0.8 : 0) - Math.min(uz, 120) * 0.008 });
      }
  });
  L.sort((x, y) => y.puan - x.puan);
  // Her gruptan ve her boydan pay: aynı kişinin on karesi gelmesin
  const S: typeof L = [], say = new Map<string, number>();
  for (const sinir of [1, 2, 4]) for (const x of L) {
    if (S.length >= n) break;
    const tur = x.ad.split(':')[0]!, g = say.get(x.g) ?? 0, tt = say.get('#' + tur) ?? 0;
    if (S.includes(x) || g >= sinir || tt >= Math.ceil((n / 4) * (1 + sinir * 0.15)) || S.some((z) => z.k === x.k)) continue;
    S.push(x); say.set(x.g, g + 1); say.set('#' + tur, tt + 1);
  }
  return S.map(({ ad, p, b, a, puan }) => ({ ad, p, b, a, puan: Math.round(puan * 100) / 100 }));
}
