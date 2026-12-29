// Tünel’in ilk seferi: batı hattındaki tren istasyonda bekler, kalkar, eğimle tırmanıp tünelde kaybolur, sonra geri iner.
// Yolcular trenle taşınır; kalkışta perondakiler alkışlar. Dönem 186 sn; sahne açıldığında kalkışa birkaç saniye vardır.
import type { OzelKur } from './index';

const P = 186;
const BAS = 8; // sahne bu saniyeden başlar
const KALK = 13;
const V = 3.6; // m/sn (Gavand’da ortalama ~4)
const A = 0.3; // m/sn²
const UZAK = 230; // burada görünmez olur
const DON = 102;
const YO = 14.1; // tuğla tünelin başladığı yer (−z)

/** Rayın yükselişi (m); modeller/tunel-ic/build.py ile aynı eğim. */
const yuksel = (y: number) => {
  const d = Math.max(0, y - YO);
  return 0.015 * d + 0.0001117 * d * d;
};
const hizlan = V / A; // süre
const dHiz = (V * V) / (2 * A); // yol
/** Kalkıştan t saniye sonra alınan yol. */
const yol = (t: number) => (t <= 0 ? 0 : t < hizlan ? (A * t * t) / 2 : dHiz + V * (t - hizlan));
const SURE = hizlan + (UZAK - dHiz) / V;
const uzaklik = (T: number) => {
  if (T < KALK) return 0;
  if (T < KALK + SURE) return yol(T - KALK);
  if (T < DON) return UZAK;
  return yol(Math.max(0, DON + SURE - T)); // aynı eğri tersinden: yavaşlayıp durur
};

const kur: OzelKur = (s) => {
  const tren = s.hareketli.get('tren') ?? [];
  const yer0 = tren.map((h) => ({ y: h.kok.position.y, k: -h.kok.position.z }));
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const yolcu = [G('yolcu-on'), G('yolcu-on2'), G('yolcu-arka'), G('yolcu-arka2')];
  const yolcu0 = yolcu.map((g) => g?.kisiler.map((q) => ({ y: q.y, z: q.z })) ?? []);
  const ugur = [G('ugur'), G('on'), G('dogu')];
  let T = BAS;
  let evre = -1;
  let gorunur = true;

  const kare = (dt: number) => {
    T += dt;
    const t = T % P;
    const d = uzaklik(t);
    const g = d < UZAK - 0.01;
    if (g !== gorunur) {
      gorunur = g;
      for (const h of tren) h.kok.visible = g;
      for (const q of yolcu) q?.goster(g);
    }
    if (g) {
      // Ray ekinden geçen teker sarsıntısı: yalnız giderken, birkaç milimetre
      const yuru = t > KALK && t < DON + SURE ? 1 : 0;
      for (let i = 0; i < tren.length; i++) {
        const o = tren[i]!.kok;
        const k = yer0[i]!.k + d;
        const on = yuksel(k + 2.45);
        const ar = yuksel(k - 2.45);
        o.position.z = -k;
        o.position.y = yer0[i]!.y + (on + ar) / 2 + yuru * 0.004 * Math.sin(d * 4.1 + i);
        o.rotation.x = Math.atan2(on - ar, 4.9);
        o.rotation.z = yuru * 0.0022 * Math.sin(d * 1.3 + i * 2);
      }
      yolcu.forEach((grup, i) =>
        grup?.kisiler.forEach((q, j) => {
          const b = yolcu0[i]![j]!;
          q.z = b.z - d;
          q.y = b.y + yuksel(-b.z + d);
        }),
      );
    }
    // 0 bekleyiş, 1 uğurlama, 2 ortalık dinlenir, 3 karşılama
    const e = t < KALK - 1.5 ? 0 : t < KALK + 17 ? 1 : t < DON + SURE - 7 ? 2 : t < DON + SURE + 6 ? 3 : 0;
    if (e !== evre) {
      evre = e;
      const alkis = e === 1 || e === 3;
      for (const grup of ugur) {
        grup?.yap(alkis ? 'alkis' : 'dur', { gecis: 0.6, dagit: alkis ? 1.6 : 3, kim: (i) => i % 4 !== 1 });
        grup?.yap(e === 2 ? 'is' : 'dur', { gecis: 0.6, dagit: 2, kim: (i) => i % 4 === 1 });
      }
      for (const grup of [yolcu[0], yolcu[2]]) grup?.yap(alkis ? 'alkis' : 'dur', { gecis: 0.6, dagit: 2, kim: (i) => i % 5 === 2 });
    }
  };
  return { kur: () => kare(0), kare };
};
export default kur;
