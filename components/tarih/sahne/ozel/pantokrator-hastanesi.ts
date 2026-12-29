// Pantokrator hastanesi: hekim hastanın nabzını tutar, doğrulup yardımcısına söyler, yeniden eğilir;
// çorbacı ocaktan aldığı tepsiyi yatak yatak dolaştırır; kadınlar koğuşunda iatraina iki yatak arasında gider gelir.
import type { OzelKur } from './index';
import type { GrupDenetim } from '../kalabalik';

type Kisi = GrupDenetim['kisiler'][number];
type Durus = 'dur' | 'egil' | 'is';
/** [x, z, bakış yönü (derece), bekleme (sn), duruş]; bekleme 0 ise yalnız geçilen nokta */
type Durak = readonly [number, number, number, number, Durus];

const CORBACI: readonly Durak[] = [
  [0.95, -0.98, -45, 6, 'dur'],
  [1.35, 0.1, 0, 0, 'dur'],
  [2.6, 0.05, 125, 7, 'egil'],
  [1.35, 0.1, 0, 0, 'dur'],
  [1.1, -1.6, 0, 0, 'dur'],
  [-1.3, -2.2, 0, 0, 'dur'],
  [-2.62, -2.1, -110, 7, 'egil'],
  [-1.3, -2.2, 0, 0, 'dur'],
  [-1.45, 1.6, 0, 0, 'dur'],
  [-2.62, 2.1, -70, 7, 'egil'],
  [-1.4, 1.5, 0, 0, 'dur'],
  [0.2, 1.6, 0, 0, 'dur'],
  [1.4, 0.2, 0, 0, 'dur'],
  [1.1, -0.9, 0, 0, 'dur'],
];
const IATRAINA: readonly Durak[] = [
  [3.45, 16.8, 0, 13, 'egil'],
  [3.3, 16.8, -90, 4, 'dur'],
  [2.75, 18.0, 0, 0, 'dur'],
  [2.75, 20.2, 0, 0, 'dur'],
  [3.45, 21.0, 180, 12, 'egil'],
  [2.75, 20.2, 0, 0, 'dur'],
  [2.75, 18.0, 0, 0, 'dur'],
];
/** Hekimin çevrimi: süre (sn), duruş, bakış yönü */
const VIZIT: readonly (readonly [number, Durus, number])[] = [
  [15, 'egil', 0],
  [6, 'dur', -75],
  [9, 'egil', 8],
  [5, 'dur', 8],
];
const RAD = Math.PI / 180;

const kur: OzelKur = (s) => {
  const hekim = s.kisi?.gruplar.get('hekim')?.kisiler[0];
  const yardimci = s.kisi?.gruplar.get('yardimci')?.kisiler[0];
  let faz = -1;
  let faza = 0;

  const gezgin = (q: Kisi | undefined, yol: readonly Durak[], hiz: number, tasir: boolean) => {
    let i = 0;
    let bekle = 0;
    let durus: string | null = null;
    /** Tepsi taşıyanın kolu yürürken de kalkık kalır. */
    const gec = (y: 'yuru' | Durus) => {
      if (!q || !s.kisi || durus === y) return;
      durus = y;
      s.kisi.hareket(q, y, 0.45);
      if (tasir) {
        s.kisi.hareket(q, 'tut', 0.01);
        q.kar = y === 'egil' ? 0.45 : 0.62;
        q.karHiz = 0;
      }
    };
    return {
      basla: () => {
        const d = yol[0]!;
        i = 0;
        durus = null;
        bekle = d[3];
        if (!q) return;
        q.x = d[0];
        q.z = d[1];
        q.r = q.hr = d[2] * RAD;
        q.hiz = hiz;
      },
      kare: (dt: number) => {
        if (!q) return;
        const d = yol[i]!;
        if (bekle > 0) {
          bekle -= dt;
          q.hr = d[2] * RAD;
          gec(d[4]);
          if (bekle <= 0) i = (i + 1) % yol.length;
          return;
        }
        const dx = d[0] - q.x;
        const dz = d[1] - q.z;
        const L = Math.hypot(dx, dz);
        if (L < 0.05) {
          if (d[3] > 0) bekle = d[3];
          else i = (i + 1) % yol.length;
          return;
        }
        gec('yuru');
        q.hr = Math.atan2(dx, dz);
        const a = Math.min(L, hiz * dt);
        q.x += (dx / L) * a;
        q.z += (dz / L) * a;
      },
    };
  };
  const corbaci = gezgin(s.kisi?.gruplar.get('corbaci')?.kisiler[0], CORBACI, 0.72, true);
  const iatraina = gezgin(s.kisi?.gruplar.get('iatraina')?.kisiler[0], IATRAINA, 0.6, false);

  const basla = () => {
    faz = -1;
    faza = 0;
    corbaci.basla();
    iatraina.basla();
  };
  return {
    kur: basla,
    an: basla,
    kare: (dt) => {
      corbaci.kare(dt);
      iatraina.kare(dt);
      if (!hekim || !s.kisi) return;
      faza -= dt;
      if (faza > 0) return;
      faz = (faz + 1) % VIZIT.length;
      const [sn, durus, yon] = VIZIT[faz]!;
      faza = sn;
      hekim.hr = yon * RAD;
      s.kisi.hareket(hekim, durus, 0.7);
      if (yardimci) s.kisi.hareket(yardimci, durus === 'dur' ? 'is' : 'dur', 0.6);
    },
  };
};
export default kur;
