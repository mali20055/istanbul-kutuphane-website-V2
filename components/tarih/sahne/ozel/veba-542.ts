// Justinianus vebası (542): örtülü sedyeler onları taşıyan dört kişinin ellerinde gider; uzaklaşan mavnada kürekçiler ve dümenci durur.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import { gait } from '../pozlar';
import { hareketYaz, kavra, poz, turler, uzan, type El } from './kavrama';
import type { OzelKur, OzelSahne } from './index';

const EL = 0.755; // sedye kollarının yerden yüksekliği
const AYAK = 0.22; // modelde kolun kendi tabanından yüksekliği
const SIRIK = 0.31; // kolun sedye ortasına uzaklığı (modeller/veba/build.py)
const SIRIK_R = 0.026;
const YAN = 0.61; // taşıyanın sedye ortasına uzaklığı
const HIZ = 0.6;
const TUTUS = 0.07; // el, bedenin bu kadar önünde
/** Taşıyanların sedyeye göre yeri: x (+ sol yan), z (+ ön). Kolların ucu 1,42 m’de. */
const DORT: [number, number][] = [
  [YAN, 1.19],
  [-YAN, 1.19],
  [YAN, -1.36],
  [-YAN, -1.36],
];
/** Giden mavnadaki yerler: x, z (baş +Z), yön (radyan) */
const YER: [number, number, number][] = [
  [-0.95, 3.75, Math.PI],
  [0.95, 3.75, Math.PI],
  [0.35, -4.7, 0],
];

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  const sedyeler = () => s.hareketli.get('sedye') ?? [];
  /** Sedyenin yolu: tarifteki kişi yolu; yer sedyenin ortasıdır. */
  let yol: [number, number, number][] = [];
  let boylar: number[] = [];
  const yer: number[] = [];
  const nokta = (u: number, o: [number, number]) => {
    let i = 1;
    while (i < boylar.length - 1 && boylar[i]! < u) i++;
    const f = (u - boylar[i - 1]!) / (boylar[i]! - boylar[i - 1]! || 1);
    o[0] = yol[i - 1]![0] + (yol[i]![0] - yol[i - 1]![0]) * f;
    o[1] = yol[i - 1]![1] + (yol[i]![1] - yol[i - 1]![1]) * f;
  };
  const A: [number, number] = [0, 0];
  const Z: [number, number] = [0, 0];
  return {
    kur() {
      const K = s.kisi;
      if (!K) return;
      const hazir = new Map<number, boolean>();
      for (let i = 0; i < 4; i++) {
        const d = K.gruplar.get(`tasiyan${i}`);
        if (!d) continue;
        if (d.yol) {
          yol = d.yol as [number, number, number][];
          boylar = d.boylar;
        }
        d.yol = null; // yürüyüşü bu betik sürer: dördü sedyeyle tek parça gider
        yer[i] = (d.g.bas ?? 0) + 1.15;
        d.kisiler.forEach((q, k) => {
          const t = turler(s)[q.kaynak];
          if (!t) return;
          if (!hazir.has(q.kaynak)) {
            hazir.set(q.kaynak, true);
            // Ağır yürüyüş; içteki kol sırıkta sabit, dıştaki kol yürüyüşle sallanır
            const R = t.kay.rig;
            const el = [kavra(t, 0, SIRIK_R), kavra(t, 1, SIRIK_R)] as const;
            const P = new T.Vector3();
            const D = new T.Vector3(0, 0, 1);
            const arka = new T.Vector3();
            (['kurek', 'vur'] as const).forEach((ad, j) => {
              const e: El | null = el[j]!;
              if (!e) return;
              const ic = j ? 1 : -1; // sırık kişinin sağında (−x) ya da solunda (+x)
              P.set(ic * (YAN - SIRIK) - R.o[0], EL - R.o[1], TUTUS - R.o[2]).divideScalar(R.H);
              arka.set(ic * 0.1, 0, -1);
              hareketYaz(t, ad, (an, B) => {
                poz(R, 'yuru', an, B);
                uzan(B, e, P, D, arka);
              });
            });
          }
          const w = gait(t.kay.rig);
          const c = t.klipler.get(DORT[k]![0] > 0 ? 'kurek' : 'vur')!;
          q.olcek = 1;
          q.yap = 'yuru';
          q.klip = [c.bas, c.n, HIZ / w.cycle, k * 0.41 + i * 0.7];
          q.kar = 1;
          q.karHiz = 0;
        });
      }
      K.gruplar.get('kurekci')?.yap('cek', { kim: (i) => i < 2 });
    },
    kare(dt: number, t: number) {
      const K = s.kisi;
      if (!K) return;
      const L = sedyeler();
      const boy = boylar.at(-1) ?? 0;
      for (let i = 0; i < L.length; i++) {
        const g = K.gruplar.get(`tasiyan${i}`)?.kisiler;
        const o = L[i]!.kok;
        if (!g || g.length < 4 || !boy) {
          o.visible = false;
          continue;
        }
        yer[i] = (yer[i]! + dt * HIZ) % boy;
        const u = yer[i]!;
        o.visible = u > 1.6 && u < boy - 1.6; // yolun başına dönerken gizlenir
        for (const q of g) q.gor = o.visible;
        if (!o.visible) continue;
        nokta(u + 1.2, A);
        nokta(u - 1.2, Z);
        const yon = Math.atan2(A[0] - Z[0], A[1] - Z[1]);
        const c = Math.cos(yon);
        const n = Math.sin(yon);
        const x = (A[0] + Z[0]) / 2;
        const z = (A[1] + Z[1]) / 2;
        let y = 0;
        for (let k = 0; k < 4; k++) {
          const q = g[k]!;
          const [a, b] = DORT[k]!;
          q.x = x + c * a + n * b;
          q.z = z - n * a + c * b;
          q.y = s.yuru?.y(q.x, q.z) ?? yol[0]![2];
          q.r = q.hr = yon;
          y += q.y / 4;
        }
        for (const q of g) q.y = y;
        o.position.set(x, y + EL - AYAK + 0.004 * Math.sin(t * 3.1 + i * 2), z);
        o.rotation.set(0, yon, 0);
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
