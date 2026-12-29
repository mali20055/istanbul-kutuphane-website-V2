// Rumelihisarı şantiyesinin zemini ve planı: tarif (sahneler/rumeli-hisari.mjs) ile model (build.py) aynı zemini kullanır.
//   node modeller/rumeli-santiye/zemin.mjs   → zemin.json (build.py okur)
// X doğu-güneydoğu (Boğaz, 110°), −X yamaç, Z güney (200°), −Z Karadeniz yönü. Gerçek yükselti, kıyı 1452 için duvarlara yaklaştırılmış.
import fs from 'node:fs';
import { arazi, fbm, yumusak, kar, cizgiye } from '../../ortak.mjs';
const ham = arazi(41.08481, 29.056, 20);
const K = [[-420, -30], [-260, 14], [-180, 32], [-125, 47], [-75, 63], [-40, 75], [0, 84], [60, 92], [100, 99], [150, 118], [220, 128], [420, 110]];
/** Kıyı çizgisi: verilen z'de denizin başladığı x */
export const kiyi = (z) => { if (z <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (z <= K[i][0]) return kar(K[i - 1][1], K[i][1], yumusak(z, K[i - 1][0], K[i][0]) * 0.4 + 0.6 * ((z - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K.at(-1)[1]; };
const yum = (x, z) => (ham(x, z) * 2 + ham(x + 11, z) + ham(x - 11, z) + ham(x, z + 11) + ham(x, z - 11)) / 6;
/** Plan noktası: krokinin pikselinden sahneye (kit/govdeler/rumeli_hisari.py ile aynı kroki) */
export const W = (px, py) => [22 + (py - 100) * 0.735, -(px - 172) * 0.735];
export const HAL = W(172, 150), SAR = W(312, 38), ZAG = W(32, 22);
/** Şantiye yolu: batı boşluğu → yamaç → iki dönüş → ana kapı → rıhtım */
export const YOL = [[-60, 9, 36.2], [-34, 5, 33.4], [-15.8, 5, 30.6], [-4, 7, 28.7], [8, 5, 26.6], [22, -13, 21.5], [25, -17.5, 20.4], [28, -14, 19.4], [32.5, 20, 13.2], [36, 24.5, 12], [39.5, 21, 10.8], [43.6, 9.8, 7.7], [47.4, 6.8, 6.2], [51, 9.6, 4.8], [54, 14, 3.8], [58, 16.8, 3.2], [64, 17, 2.9], [73, 9, 2.1]];
export const TERAS = [4, 33, 28.8]; // çadır düzlüğü
export const SEYIR = [26.8, 9.6, 19.2]; // hükümdarın durduğu düzlük
/** Yarım kulelerin yüzleri: yüz i, ortası φ = 360·i/n (0 = güney, 90 = Boğaz); H: `kot`tan üst kota metre */
export const KULE = {
  halil: { c: HAL, R: 11.65, ri: 5.15, n: 12, kot: 2.7, H: [11.4, 11.4, 12.3, 13.2, 14.1, 14.1, 13.2, 12.3, 10.9, 10.1, 10.1, 10.9] },
  zaganos: { c: ZAG, R: 13.35, ri: 7.65, n: 24, kot: 57, H: [10.6, 10.6, 11.5, 11.5, 11.5, 12.4, 12.4, 12.4, 12.4, 11.5, 11.5, 10.6, 9.7, 9.7, 8.8, 8.8, 7.9, 7.9, 7.9, 7.9, 8.8, 8.8, 9.7, 9.7] },
  saruca: { c: SAR, R: 11.65, ri: 4.65, n: 24, kot: 27.5, H: [14.0, 14.0, 14.9, 14.9, 15.8, 15.8, 15.8, 16.7, 16.7, 15.8, 14.9, 14.9, 14.0, 13.1, 13.1, 12.2, 12.2, 11.3, 11.3, 11.3, 12.2, 12.2, 13.1, 13.1] },
};
/** Kulenin duvar üstü: φ açısı, merkezden r metre → [x, z, y] */
export const ustu = (ad, fi, r) => { const k = KULE[ad], i = ((Math.round((fi / 360) * k.n) % k.n) + k.n) % k.n, a = (fi * Math.PI) / 180; return [k.c[0] + r * Math.sin(a), k.c[1] + r * Math.cos(a), k.kot + k.H[i] - (r > k.ri + 0.7 && r < k.R - 0.8 ? 0.35 : 0)]; };
/** Perdeler: [krokide baş, son, [t, yükseklik]...]; saat yönünün tersi (dışarısı sağda) */
export const PERDE = {
  dogu: [[[41, 155], [85, 152], [[0, 5.0], [0.5, 5.6], [1, 7.2]]], [[85, 152], [130, 152], [[0, 8.6], [0.62, 8.6], [0.64, 7.4], [1, 5.8]]], [[130, 152], [172, 150], [[0, 6.4], [1, 6.6]]]],
  kuzey: [[[172, 150], [203, 130], [[0, 4.2], [1, 2.9]]], [[203, 130], [222, 106], [[0, 2.2], [1, 3.4]]], [[222, 106], [303, 103], [[0, 3.6], [0.4, 5.2], [0.7, 6.4], [1, 7.6]]], [[303, 103], [312, 38], [[0, 6.6], [0.5, 4.0], [1, 5.6]]]],
  bati: [[[312, 38], [265, 48], [[0, 9.0], [1, 9.0]]], [[265, 48], [225, 48], [[0, 9.0], [0.5, 9.0], [0.52, 7.4], [1, 6]]], [[225, 48], [193, 48], [[0, 5.2], [1, 3.4]]], [[193, 48], [155, 49], [[0, 2.4], [1, 1.2]]], [[155, 49], [97, 47], [[0, 2.2], [0.5, 4.4], [1, 6]]], [[97, 47], [32, 22], [[0, 6.6], [1, 8]]]],
  guney: [[[32, 22], [48, 62], [[0, 6.4], [1, 4.4]]], [[48, 62], [44, 98], [[0, 3.6], [1, 2.4]]], [[44, 98], [41, 155], [[0, 1.8], [0.5, 2.8], [1, 4.4]]]],
};
/** Küçük burçlar: kroki noktası, yarıçap, yüz sayısı, yerden yükseklik, hangi perdeyle birlikte */
export const BURC = [[[97, 47], 6.2, 16, 7.4, 'bati'], [[155, 49], 3.6, 4, 2.6, 'bati'], [[193, 48], 4.4, 14, 3.4, 'bati'], [[225, 48], 4.2, 6, 7.2, 'bati'], [[265, 48], 4.2, 14, 11.4, 'bati'], [[303, 103], 5.0, 8, 9.4, 'kuzey'], [[222, 106], 3.9, 6, 4.6, 'kuzey'], [[203, 130], 5.2, 14, 3.4, 'kuzey'], [[130, 152], 3.9, 6, 7.4, 'dogu'], [[85, 152], 4.4, 14, 9.6, 'dogu'], [[41, 155], 6.0, 5, 6.6, 'dogu'], [[44, 98], 4.4, 8, 3.2, 'guney'], [[48, 62], 4.0, 14, 5.2, 'guney']];
export const KAPI = { z: 16.8, en: 3.8 }; // ana kapı: Halil Paşa kulesinin hemen güneyinde, yol buradan geçer
const yolda = (x, z) => { const c = cizgiye(x, z, YOL); let s = 0; for (let i = 1; i < YOL.length; i++) { const L = Math.hypot(YOL[i][0] - YOL[i - 1][0], YOL[i][1] - YOL[i - 1][1]); if (c.yer <= s + L + 1e-6) return { d: c.d, y: kar(YOL[i - 1][2], YOL[i][2], (c.yer - s) / L) }; s += L; } return { d: c.d, y: YOL.at(-1)[2] }; };
export const h = (x, z) => {
  const ic = x > -300 && x < 330 && z > -430 && z < 430; let y = ham(x, z);
  if (ic) {
    const d = kiyi(z) - x, w = yumusak(Math.min(x + 300, 330 - x, 430 - Math.abs(z)), 0, 60); let r = yum(x, z);
    r += (2.0 * (fbm(x / 40, z / 40, 3, 3) - 0.5) + 0.5 * (fbm(x / 8, z / 8, 3, 8) - 0.5)) * yumusak(d, 20, 50);
    const p = d < 0 ? Math.max(-7, -0.35 + d * 0.16) : d < 4 ? -0.35 + d * 0.42 : d < 32 ? 1.33 + (d - 4) * 0.066 + 0.18 * (fbm(x / 6, z / 6, 3, 5) - 0.5) : 3.18 + (d - 32) * 0.56;
    // iki yüzeyin yumuşak küçüğü; kıyıda yalnız profil
    const k = 3, u = Math.max(0, k - Math.abs(r - p)) / k, m = Math.min(r, p) - u * u * k * 0.25;
    y = kar(y, d < 24 ? p : kar(p, m, yumusak(d, 24, 34)), w);
    if (x > -66 && x < 84 && z > -30 && z < 60) {
      const t = Math.hypot((x - TERAS[0]) / 10.5, (z - TERAS[1]) / 8.5); y = kar(TERAS[2] + 0.06 * (fbm(x / 3, z / 3, 2, 6) - 0.5), y, yumusak(t, 0.9, 1.75));
      const g = Math.hypot((x - SEYIR[0]) / 5.6, (z - SEYIR[1]) / 6.2); y = kar(SEYIR[2] + 0.05 * (fbm(x / 3, z / 3, 2, 16) - 0.5), y, yumusak(g, 0.86, 1.6)); const q = yolda(x, z); y = kar(q.y + 0.05 * (fbm(x / 2, z / 2, 2, 6) - 0.5), y, yumusak(q.d, 2.3, 5.4));
    }
  } else if (y > -1 && y < 0.6) y = y < 0.2 ? -1.2 : 0.7;
  return y;
};
export const yolUzak = (x, z) => cizgiye(x, z, YOL).d;
if (process.argv[1]?.endsWith('rumeli-santiye/zemin.mjs')) {
  const x0 = -64, z0 = -132, en = 88, boy = 133, a = 2, Y = []; for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) Y.push(+h(x0 + i * a, z0 + j * a).toFixed(2));
  fs.writeFileSync(new URL('./zemin.json', import.meta.url), JSON.stringify({ x0, z0, en, boy, a, Y, KULE, PERDE: Object.fromEntries(Object.entries(PERDE).map(([k, v]) => [k, v.map(([p, q, H]) => [W(...p), W(...q), H])])), BURC: BURC.map(([p, ...k]) => [W(...p), ...k]), KAPI, YOL_Z: 5 }));
  const X = []; for (let x = -60; x <= 110; x += 10) X.push(x); console.log('     ' + X.map((x) => String(x).padStart(5)).join('')); for (let z = -130; z <= 130; z += 20) console.log(String(z).padStart(5) + X.map((x) => h(x, z).toFixed(0).padStart(5)).join(''));
  console.log('HAL', HAL, h(...HAL), 'SAR', SAR, h(...SAR), 'ZAG', ZAG, h(...ZAG));
}
