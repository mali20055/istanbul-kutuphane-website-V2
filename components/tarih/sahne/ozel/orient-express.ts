// Yeni gelmiş trenin lokomotifi: silindirlerden buhar boşaltır, düdük çalar, bacası soluk alır. 34 saniyelik döngü.
import type { OzelKur } from './index';

const P = 34;
const BAS = 1.5; // sahne açılır açılmaz ilk buhar boşalır
/** Buhar boşaltma anları: [başlangıç, süre, güç] */
const BUHAR: readonly (readonly [number, number, number])[] = [
  [2.5, 5.2, 1],
  [21, 3.4, 0.75],
];
/** Düdük: [başlangıç, süre] (uzun, kısa) */
const DUDUK: readonly (readonly [number, number])[] = [
  [13, 1.5],
  [15, 0.55],
];
const egri = (t: number, bas: number, sure: number) => {
  const u = t - bas;
  if (u < 0 || u > sure + 2.4) return 0;
  return u < 0.35 ? u / 0.35 : u < sure ? 1 : Math.max(0, 1 - (u - sure) / 2.4);
};

/** Ses motorunun iç parçaları: düdük ve buhar için hazır katman yok. */
interface SesIci {
  acik: boolean;
  ctx: AudioContext | null;
  ana: GainNode;
  bant: (cik: AudioNode, hz: number, q: number, t0: number, sure: number, tip?: BiquadFilterType) => AudioNode;
}

const kur: OzelKur = (s) => {
  const silindir = s.hava?.bul('silindir') ?? [];
  const duduk = s.hava?.bul('duduk') ?? [];
  const baca = s.hava?.bul('baca') ?? [];
  const ventil = s.hava?.bul('ventil') ?? [];
  let T = BAS;
  let once = BAS;

  const ses = (): SesIci | null => {
    const q = s.ses as unknown as SesIci | undefined;
    return q?.acik && q.ctx ? q : null;
  };
  const tisla = (sure: number, v: number) => {
    const q = ses();
    if (!q) return;
    const t = q.ctx!.currentTime;
    const g = q.ctx!.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.25);
    g.gain.setValueAtTime(v, t + sure * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure + 1.6);
    g.connect(q.ana);
    q.bant(g, 4200, 0.45, t, sure + 1.7);
    q.bant(g, 1500, 0.6, t, sure + 1.7);
  };
  // Buhar düdüğü: üç yakın perde, hafif titrek, arkasında hava sesi
  const otur = (sure: number) => {
    const q = ses();
    if (!q) return;
    const c = q.ctx!;
    const t = c.currentTime;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.09);
    g.gain.setValueAtTime(0.1, t + sure);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure + 0.35);
    g.connect(q.ana);
    for (const hz of [587, 740, 880]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz * 0.93, t);
      o.frequency.linearRampToValueAtTime(hz, t + 0.12);
      o.frequency.setValueAtTime(hz, t + sure);
      o.frequency.linearRampToValueAtTime(hz * 0.9, t + sure + 0.3);
      o.connect(g);
      o.start(t);
      o.stop(t + sure + 0.4);
    }
    q.bant(g, 2600, 0.7, t, sure + 0.4);
  };

  const kare = (dt: number) => {
    T += dt;
    const t = T % P;
    const o = once <= t ? once : -1; // döngü başa sardıysa
    let b = 0;
    for (const [bas, sure, guc] of BUHAR) {
      b = Math.max(b, egri(t, bas, sure) * guc);
      if (o < bas && t >= bas) tisla(sure, 0.16 * guc);
    }
    let d = 0;
    for (const [bas, sure] of DUDUK) {
      const u = t - bas;
      if (u > -0.05 && u < sure) d = 1;
      else if (u >= sure && u < sure + 0.8) d = Math.max(d, 1 - (u - sure) / 0.8);
      if (o < bas && t >= bas) otur(sure);
    }
    for (const q of silindir) q.guc(b);
    for (const q of duduk) q.guc(d);
    const soluk = 0.72 + 0.28 * Math.sin(T * 1.9) * Math.sin(T * 0.37);
    for (const q of baca) q.guc(soluk);
    for (const q of ventil) q.guc(0.55 + 0.45 * Math.max(0, Math.sin(T * 0.5)));
    once = t;
  };
  return { kare };
};
export default kur;
