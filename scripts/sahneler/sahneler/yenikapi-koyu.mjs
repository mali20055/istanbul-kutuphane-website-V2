// Yenikapı'daki Neolitik köy, MÖ 6000 dolayları. X doğu, −Z kuzey. Dere köyün doğusundan güneye iner, güneyde bataklığa açılır; deniz uzakta, ufuktadır.
import { rastgele, fbm, yumusak, dizi, serp, kar, cizgiye, icinde } from '../ortak.mjs';
const f = rastgele(6000);
const DERE = [[18, -260], [13, -120], [8.6, -45], [6.1, -14], [5.6, 0], [6.6, 12], [9, 24], [7, 36], [-5, 46], [-24, 51], [-60, 56], [-150, 72]];
const BATI = [...DERE, [-900, 72], [-900, -260]];
/** Kil üstündeki izler: [x, z, yön (0 = güney), boy, sağ/sol, derinlik]. Ölçüler kazıdaki sınırların içinde: 15,9–28,9 cm. */
const izDizisi = (x, z, yon, boy, adim, en, n, der, tohum) => { const r = rastgele(tohum), a = (yon * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); return dizi(n, (i) => { const y = i % 2 ? 1 : -1, t = i * adim + r.ara(-0.02, 0.02), k = y * en + r.ara(-0.012, 0.012); return [x + s * t + c * k, z + c * t - s * k, yon + y * 7 + r.ara(-4, 4), boy, y, der * r.ara(0.86, 1.1)]; }); };
export const IZLER = [
  ...izDizisi(-0.22, -2.02, 1, 0.262, 0.56, 0.085, 8, 0.034, 1), ...izDizisi(0.24, -1.94, -1, 0.174, 0.37, 0.06, 11, 0.025, 2),  // yetişkin ve çocuk
  ...izDizisi(-0.66, -1.9, 3, 0.286, 0.66, 0.095, 6, 0.017, 3), ...izDizisi(0.78, -1.75, -28, 0.243, 0.6, 0.085, 6, 0.018, 4), ...izDizisi(0.62, 2.0, 186, 0.162, 0.36, 0.055, 7, 0.018, 5),
  [-0.52, 0.42, 60, 0.21, 1, 0.02], [0.52, -0.62, -100, 0.225, -1, 0.02], [-0.74, 1.35, 130, 0.185, 1, 0.018],
];
const TABAN = (u) => (u < 0.12 ? 0.075 + 0.35 * u : u < 0.42 ? kar(0.117, 0.092, (u - 0.12) / 0.3) : u < 0.72 ? kar(0.092, 0.178, (u - 0.42) / 0.3) : kar(0.178, 0.1, (u - 0.72) / 0.28));
const izDerinligi = (x, z) => {
  let d = 0;
  for (const [ix, iz, y, L, yan, der] of IZLER) {
    const dx = x - ix, dz = z - iz; if (dx * dx + dz * dz > 0.045 + L * L * 0.3) continue;
    const a = (y * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), u = (dx * s + dz * c) / L + 0.5, v = ((dx * c - dz * s) * yan) / L;
    const e = Math.max(Math.abs(v + 0.03 * Math.sin(u * 3.1)) / TABAN(Math.min(1, Math.max(0, u))), Math.abs(u - 0.5) / 0.5), t = u > 0.3 && u < 0.52 ? 0.72 : 1;
    d = Math.max(d, der * t * (1 - yumusak(e, 0.42, 1.08))); d -= der * 0.3 * Math.exp(-(((e - 1.24) / 0.2) ** 2)) * (d > der * 0.4 ? 0 : 1);
  }
  return d;
};
const h = (x, z) => {
  const c = cizgiye(x, z, DERE), w = 2.4 + 1.1 * (fbm(c.yer / 8, 3, 2, 5) - 0.4), d = c.d - w, bati = icinde(x, z, BATI) ? 1 : 0, r = Math.hypot(x + 20, z), n = fbm(x / 26, z / 26, 3, 3) - 0.5;
  if (d < 0) { const y = -0.75 * (1 - (c.d / w) ** 2) - 0.02; if (z < 46) return y; }
  let y = 0.062 * Math.min(d, 4.6) + (d > 0 ? 0 : 0.02);
  y += bati ? yumusak(d, 4.6, 11.5) * 1.25 + 0.016 * Math.max(0, d - 11) : yumusak(d, 2.5, 10) * 0.7;
  y += n * 0.7 * yumusak(d, 12, 40);
  const kuzey = yumusak(-z * 0.75 - x * 0.7, -30, 260), dogu = yumusak(x, 60, 420) * 0.55;  // batı ve kuzeyde ormanlı sırtlar
  y += Math.max(kuzey, dogu) * yumusak(r, 55, 420) * (7 + 34 * fbm(x / 190, z / 190, 3, 8)) * (1 - yumusak(z, 60, 260) * 0.9);
  const g = yumusak(z + x * 0.12, 47, 66) * (1 - yumusak(-x, 60, 240) * 0.8);  // güneyde bataklık
  if (g > 0) y = kar(y, 0.18 + 2.6 * (fbm(x / 17, z / 13, 3, 14) - 0.53), g);
  y = kar(y, -4, yumusak(z + 60 * fbm(x / 150, 2, 2, 6), 430, 760));  // uzakta deniz
  const yakin = Math.max(Math.abs(x) - 0.95, Math.abs(z) - 2.25);
  if (yakin < 0.5) { const k = 1 - yumusak(yakin, 0, 0.5); y += k * (0.028 * (fbm(x * 2.2, z * 2.2, 3, 21) - 0.5) + 0.01 * (fbm(x * 9, z * 9, 2, 22) - 0.5) - izDerinligi(x, z)); }
  return y;
};
// Kulübeler kuzeybatı–güneydoğu doğrultulu sıralarda (kazıdaki dizilime göre); kapılar güneybatıya
const K = '#neolitik-kulube/', R = -35;
const EV = [['dikdortgen', -9.6, 10.8], ['yapim', -7.6, -2.6], ['dikdortgen', -17.4, 5.0], ['oval', -25.4, 0.4], ['dikdortgen', -33.4, -5.4], ['dikdortgen', -17.9, -9.8], ['dikdortgen', -26.3, -15], ['oval', -34.4, -20.6], ['dikdortgen', -13, -19], ['kucuk', -20.8, -24.4], ['dikdortgen', -29.2, -30], ['kucuk', -28.6, 13.4], ['dikdortgen', -41.6, -11.2], ['kucuk', -37.6, 8]];
const evde = (x, z, p = 3.6) => EV.some(([, a, b]) => Math.hypot(x - a, z - b) < p);
const dereye = (x, z) => cizgiye(x, z, DERE).d;
const avlu = (x, z) => Math.max(...EV.map(([, a, b]) => 1 - yumusak(Math.hypot(x - a, z - b), 4, 8.5)), 1 - yumusak(Math.hypot((x + 12) / 1.5, z - 16.5), 4, 9));
const izAlani = (x, z) => 1 - yumusak(Math.max(Math.abs(x) - 1.2, (Math.abs(z) - 3) * 0.5), 0, 1.6);
const OCAK = [[-7.3, 17.7], [-20.8, -2.8]];
export default {
  id: 'yenikapi-koyu', ozel: 'yenikapi-koyu', ad: 'Yenikapı’daki köy', tarih: 'MÖ 6000 dolayları', odak: [-6, 9], yaricap: 46, yakinMenzil: 34, ortaMenzil: 90,
  gok: { hdr: 'ogleden', gunes: { az: 236, yuk: 25, guc: 9.5, renk: '#ffd6a6' }, siddet: 1, pozlama: 0.62, sis: { renk: '#c9cfc9', uzak: 900, tavan: 90 } },
  zemin: { kare: [-0.95, -2.25, 0.95, 2.25], adim: 0.018, uzak: 1000, buyume: 1.078, h, kat: ['toprak', 'cayir', 'kiyi', 'ot'], olcek: [2.6, 3, 2.7, 3.4],
    agirlik: (x, z, y) => { const d = dereye(x, z) - 2.4, n = fbm(x / 5, z / 5, 3, 4), a = avlu(x, z), kil = Math.max(1 - yumusak(d + (n - 0.5) * 2.4, 3.4, 5.4), 1 - yumusak(y, 0.02, 0.1), izAlani(x, z)), uzak = yumusak(Math.hypot(x + 15, z), 45, 120);
      return [a * 1.5 + 0.25 * yumusak(n, 0.5, 0.7), (1 - a) * (1 - kil) * (0.5 + n) * (1 - uzak * 0.7), kil * 2.2, (1 - a) * (1 - kil) * (0.25 + 0.9 * (1 - n) * 0.6 + uzak)]; } },
  deniz: { y: 0, dalga: 0.03, yon: 200, renk: '#1d2a22', sig: '#5b5a40', berrak: 0.45, kopuk: 0 },
  yapilar: () => EV.map(([m, x, z], i) => ({ m: K + m, x, z, r: R + ((i * 37) % 11) - 5, modul: false, dy: 0 })),
  esya: () => [
    ...OCAK.map(([x, z]) => ({ m: K + 'ocak', x, z, r: f() * 360 })),
    { m: K + 'oturak', x: -8.9, z: 16.9, r: 40, s: 1.1 }, { m: K + 'oturak', x: -5.9, z: 16.4, r: -50, s: 1.1 }, { m: K + 'ogutme', x: -10.6, z: 18.6, r: 20 }, { m: K + 'kup', x: -12.3, z: 14.2, r: 40 }, { m: K + 'comlek', x: -11.6, z: 14.7, r: 90 }, { m: K + 'comlek', x: -6.3, z: 18.6, r: 10 }, { m: K + 'canak', x: -8.1, z: 18.5, r: 200 }, { m: K + 'canak', x: -11.3, z: 19.2, r: 70 }, { m: K + 'comlek', x: -3.3, z: 1.6, r: 0 },
    { m: K + 'camur-cukuru', x: -4.0, z: 2.6, r: 30 }, { m: K + 'saz-demeti', x: -11.6, z: 0.9, r: 48, s: 0.8 }, { m: K + 'saz-demeti', x: -3.6, z: -5.6, r: -40, s: 0.8 }, { m: K + 'saz-demeti', x: -4.6, z: -6.7, r: -32, s: 0.72 }, { m: K + 'odun', x: -5.6, z: 14.4, r: 70 }, { m: K + 'odun', x: -21.6, z: 9.2, r: 55 }, { m: K + 'odun', x: -22.8, z: -4.9, r: 20 },
    { m: K + 'deri-cerceve', x: -13.6, z: 18.6, r: 165 }, { m: '!3-deri-askisi', x: -21.5, z: 15.6, r: 200 }, { m: K + 'tahil-kabi', x: -14.9, z: 9.4 }, { m: K + 'tahil-kabi', x: -12.9, z: -3.9 }, { m: K + 'kup', x: -16.0, z: 10.0 },
    { m: '@1-palamut-kurutma', x: 1.9, z: 11.6, r: 78 }, { m: '@1-palamut-kurutma', x: 2.3, z: 15.0, r: 70 }, { m: K + 'kano', x: 4.9, z: 18.4, r: 78 }, { m: '!0-sepet-takimi', x: -6.7, z: 21.7, r: 20, s: 0.85 }, { m: '!0-sepet-kucuk', x: -10.1, z: 17.7, r: 50 },
    ...[[-5.2, -10.2, 62], [-3.4, -12.6, 40], [-5.6, -15.2, 95], [-8.2, -14.4, 0], [-37, 1.5, 60], [-24.6, 17.8, 105], [-27.4, 18.4, 92]].map(([x, z, r]) => ({ m: K + 'cit', x, z, r })),
    { m: K + 'mezar', x: -33.6, z: 21.4, r: 20 }, { m: K + 'mezar', x: -36.4, z: 23.2, r: 65 }, { m: K + 'mezar', x: -31.2, z: 24.2, r: 100, s: 0.8 },
    ...[[2.9, -7.9, 100, 1], [3.7, 7.0, 76, 1.05], [9.9, 4.2, 68, 1.2], [1.6, 23.6, 30, 0.9], [9.4, -12, 104, 1.1]].map(([x, z, r, s]) => ({ m: K + 'devrik', x, z, r, s, dy: -0.05 })),
    ...serp({ alan: [-40, -30, 14, 40], n: 26, ara: 4, tohum: 77, uygun: (x, z) => (evde(x, z, 4.4) || izAlani(x, z) > 0 || dereye(x, z) < 2.6 ? 0 : 0.6) }).map((p) => ({ m: '0/kaya-sacilim', x: p.x, z: p.z, r: p.a, s: 0.12 + p.u * 0.16 })),
  ],
  agac: () => [
    { m: '0/ak-sogut', x: 12.6, z: 6.4, r: 30, s: 0.72 }, { m: '0/ak-sogut', x: 13.8, z: -9, r: 160, s: 0.85 }, { m: '0/ak-sogut', x: 1.6, z: -24, r: 80, s: 0.7 }, { m: '0/ak-sogut', x: 16.2, z: 22, r: 210, s: 0.78 }, { m: '0/mese-yasli', x: -44, z: 9, r: 0, s: 0.62 }, { m: '0/mese', x: -23, z: -40, r: 0, s: 0.7 }, { m: '0/mese-yasli', x: -6, z: -34, r: 50, s: 0.6 }, { m: '0/mese', x: -48, z: -20, r: 120, s: 0.72 }, { m: '0/mese-yasli', x: 24, z: -4, r: 90, s: 0.6 }, { m: '0/mese', x: 27, z: 14, r: 10, s: 0.6 },
    // orman: köyün çevresinde sık kuşak, uzakta seyrek
    ...serp({ alan: [-150, -130, 130, 60], n: 330, ara: 6.4, tohum: 3, uygun: (x, z) => { const r = Math.hypot(x + 14, z); return r < 50 || r > 135 || (Math.abs(x - 10) < 14 && z < 60) || dereye(x, z) < 9 || z > 40 ? 0 : (1 - yumusak(r, 84, 130) * 0.75) * yumusak(fbm(x / 40, z / 40, 3, 7), 0.28, 0.46); } }).map((p) => ({ m: f.sec(['0/mese', '0/mese', '0/mese-yasli']), x: p.x, z: p.z, r: p.a, s: 0.5 + p.u * 0.3, dy: -0.3, lod: 'uzak' })),
    ...serp({ alan: [-420, -520, 460, 420], n: 230, ara: 13, tohum: 5, uygun: (x, z) => (Math.hypot(x + 14, z) < 130 || dereye(x, z) < 12 ? 0 : (z > 60 ? 0.25 : 1) * yumusak(fbm(x / 80, z / 80, 3, 9), 0.4, 0.56)) }).map((p) => ({ m: '0/mese-yasli', x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.4, dy: -0.3, lod: 'uzak' })),
    ...serp({ alan: [-60, -60, 40, 44], n: 44, ara: 3.6, tohum: 8, uygun: (x, z) => (evde(x, z, 6.5) || avlu(x, z) > 0 || dereye(x, z) < 6 || Math.abs(x) < 3 ? 0 : yumusak(Math.hypot(x + 14, z - 2), 16, 34)) }).map((p) => ({ m: f.sec(['0/alcak-cali', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.6 })),
    // sazlık: doğu yakası, dere dirseği, güneydeki bataklık
    ...serp({ alan: [-60, -60, 60, 130], n: 170, ara: 2.6, tohum: 12, uygun: (x, z) => { const d = dereye(x, z), bat = icinde(x, z, BATI); if (z > 50) { const y = h(x, z); return y > -0.4 && y < 0.3 ? 0.55 : 0; } return d < 2 || d > 5 ? 0 : bat ? (z > 26 ? 0.8 : z < -9 ? 0.4 : 0) : 0.8; } }).map((p) => ({ m: Math.hypot(p.x, p.z - 12) < 26 ? f.sec(['%0/bahce/saz-cift', '0/sazlik-serit', '0/sazlik-serit']) : '0/sazlik-serit', x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.1 })),
  ],
  cim: () => serp({ alan: [-30, -20, 14, 32], n: 7600, ara: 0.17, tohum: 21, uygun: (x, z) => { if (f() > (Math.hypot(x + 2, z - 22) < 9 || Math.hypot(x + 4, z - 4) < 8 ? 1 : 0.34)) return 0; const d = dereye(x, z); return d < 2.8 || izAlani(x, z) > 0.02 ? 0 : yumusak(d, 6.4, 8.5) * (1 - avlu(x, z)) * yumusak(fbm(x / 6, z / 6, 3, 4), 0.34, 0.6); } }).map((p) => ({ x: p.x, z: p.z, s: 0.45 + p.u * 0.6, t: Math.floor(p.v * 4) })),
  hareketli: [],
  aksesuar: { saz: { m: K + 'saz-yuk', kemik: 'sirt', yer: [0.02, 0.12, -0.14], don: [0, 0, 68] } },
  kalabalik: () => {
    const e = '#a08468', k = '#8a725a', donus = [[1.0, 17.2], [-2.8, 17.6], [-3.4, 8], [-3.2, -5], [-0.4, -6.2]];
    return [
      { ad: 'yetiskin', kim: '1-kole', n: 1, yol: [[-0.24, -1.4], [-0.24, 3], [0, 9], ...donus, [-0.24, -1.4]], sira: 1, hiz: 0.55, bas: 3.4, renk: e, tohum: 3 },
      { ad: 'cocuk', kim: '1-kadin-peplos', n: 1, yol: [[0.3, -1.4], [0.3, 3], [0.55, 9], ...donus.map(([x, z]) => [x + 0.55, z - 0.4]), [0.3, -1.4]], sira: 1, hiz: 0.55, bas: 3.7, olcek: 0.64, renk: k, tohum: 4 },
      { ad: 'ocakbasi', kim: '1-kadin-peplos', yerler: [[-6.35, 18.0, -110], [-10.9, 17.9, 170]], yap: 'egil', renk: k }, { ad: 'oturan', kim: '1-kurekci', yerler: [[-8.95, 16.9, 60], [-5.9, 16.35, -35]], yap: 'dur', renk: e },
      { ad: 'agci', kim: '1-ag-tamir', yerler: [[-4.4, 21.0, 30]], yap: 'dur', renk: k }, { ad: 'derici', kim: '1-kole', yerler: [[-13.3, 19.9, 185]], yap: 'is', renk: e },
      { ad: 'sivaci', kim: ['1-kole', '1-zanaatkar'], yerler: [[-4.7, -1.0, -125], [-5.9, 0.7, -140], [-3.6, -2.9, -125]], yap: 'is', renk: e }, { ad: 'orgucu', kim: '1-kole', yerler: [[-9.7, -0.6, 145]], yap: 'is', renk: k }, { ad: 'camurcu', kim: '1-kole', yerler: [[-4.9, 2.9, 90]], yap: 'egil', renk: k },
      { ad: 'sazci', kim: '1-kole', n: 2, yol: [[2.6, 21.6], [-1.4, 17.4], [-3.0, 9], [-3.0, 4.6]], dongu: 'gitgel', hiz: 0.7, yay: 0.2, aksesuar: ['saz'], renk: k }, { ad: 'sucu', kim: '1-amphora-tasiyan', n: 1, yol: [[3.0, 9.4], [-1.6, 12.4], [-3.6, 15.2], [-4.6, 19.4]], dongu: 'gitgel', hiz: 0.8, yay: 0.1, renk: e },
      { ad: 'cocuklar', kim: ['1-kadin-peplos', '1-kole'], yerler: [[-8.6, 19.4, 30], [-16.9, 12.4, 90], [-15.9, 12.7, -90]], yap: 'dur', olcek: 0.62, renk: k }, { ad: 'kosan', kim: '1-kole', n: 2, yol: [[-24, 7.6], [-13.4, 1.6], [-12.4, 1.4], [-12.6, 4.6], [-13.3, 12.6], [-13.6, 15.8], [-20, 13.2], [-24, 7.6]], yap: 'kos', hiz: 2.1, yay: 0.3, olcek: 0.62, renk: e },
      { ad: 'coban', kim: '1-coban', yerler: [[-2.2, -11.2, 60]], yap: 'dur', renk: '#8c7a66' }, { ad: 'suru', kim: ['0-keci', '0-koyun', '0-keci', '0-koyun-otlayan', '0-yavru-keci'], n: 14, alan: [-4.5, -24, 2.6, -11.5], yap: 'yuru', hiz: 0.35 }, { ad: 'sigir', kim: '1-sigir', yerler: [[17, 2, 200], [20.5, -4, 120], [15.6, -14, 20], [22, 8, 260]], yap: 'dur' },
      { ad: 'kopek', kim: '0-kopek-yatan', yerler: [[-2.7, 20.9, 60]], yap: 'dur' }, { ad: 'kopek2', kim: '0-kopek-sokak', n: 1, yol: [[-1.4, 20.4], [-9.4, 20.6], [-16, 20], [-20, 13.4]], dongu: 'gitgel', hiz: 0.7 }, { ad: 'domuz', kim: '0-domuz', n: 3, alan: [-23, -6, -13, -3], yap: 'yuru', hiz: 0.3 },
      { ad: 'ordek', kim: '0-ordek', yerler: [[7.4, 7.6, 160, -0.06], [8.1, 8.6, 190, -0.06], [6.6, 3.4, 150, -0.06], [9.2, 26.6, 80, -0.06], [8.4, 28, 60, -0.06]], yap: 'dur' }, { ad: 'leylek', kim: '0-leylek', yerler: [[8.9, -2.6, 230], [10.9, 14.4, 250], [4.5, 33.4, 320]], yap: 'dur' },
      { ad: 'uzak', kim: ['1-kole', '1-kadin-peplos'], yerler: [[-19.6, -1.6, 220], [-21.9, -3.4, 60], [-24, -7.6, 120], [-30, 4.6, 80], [-27.6, 5.2, 260], [-15.6, -14.2, 90]], yap: 'is', renk: e },
    ];
  },
  isikler: [[-9.6, 10.8], [-17.4, 5.0], [-25.4, 0.4], [-17.9, -9.8]].map(([x, z]) => ({ yer: [x, h(x, z) + 0.7, z], guc: 26, renk: '#ff9a55', r: 0.18 })),  // içerideki ocakların közü
  hava: [
    { tur: 'ates', yerler: OCAK, boy: 0.42 }, { tur: 'duman', yerler: OCAK, n: 20, boyut: [0.18, 2.4], omur: 9, hiz: 0.9, yogun: 0.4, koz: 0.35, ruzgar: [0.35, -0.2] },
    { tur: 'duman', yerler: [[-25.4, h(-25.4, 0.4) + 3.9, 0.4], [-34.4, h(-34.4, -20.6) + 3.9, -20.6], [-17.4, h(-17.4, 5) + 4.1, 5]], n: 14, boyut: [0.35, 3.2], omur: 12, hiz: 0.7, yogun: 0.28, koz: 0, ruzgar: [0.35, -0.2] }, { tur: 'kus', yer: [18, 16, 48], r: 34, n: 12, boy: 0.8 }, { tur: 'toz', kutu: [-22, 0.4, 2, 8, 5, 28], n: 260 },
  ],
  bilgi: [
    { baslik: 'Dal örgü kulübeler', metin: 'Kazıda, ahşap direklerin arası dalla örülüp çamurla sıvanmış yapıların kalıntıları bulundu. Dörtgen olanlar çoğunlukla 5 × 5, 3 × 3 metre ya da daha küçüktü. Direklerin dibi taşla desteklenmişti.', yer: [-9.2, 2.6, 14.2], duzey: 'belgeli', kaynak: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }], menzil: 18 },
    { baslik: 'Kildeki izler', metin: 'Kazıda, dere yatağındaki ıslak kile basılmış 2.080 ayak izi belgelendi; en küçüğü 15,9, en büyüğü 28,9 santimetre. İzler hemen suyla dolduğu, sonra mil ve kumla örtüldüğü için bozulmadı. Çoğu, büyük olasılıkla deri ayakkabı giymiş birine aittir; yalın ayak izi azdır.', yer: [0, 0.9, 0.4], duzey: 'belgeli', kaynak: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }], menzil: 16 },
    { baslik: 'Dere ve bataklık', metin: 'Köy, bugünkü Bayrampaşa Deresi’nin bir kolunun beslediği bataklığın kıyısındaydı. O sıralarda deniz bugünkünden alçaktı; yerleşme bugünkü deniz seviyesinin 6,3 metre altında bulundu.', yer: [4.4, 1.7, 4], duzey: 'belgeli', kaynak: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }], menzil: 16 },
    { baslik: 'Sürü, balık ve av', metin: 'Kazıdan sığır, koyun, keçi, domuz ve köpek kemikleri çıktı. Köylüler balık da tutuyor, geyik de avlıyordu; buğday ambarları ve öğütme taşı tarım yaptıklarını gösterir.', yer: [2.0, 2.1, 12.8], duzey: 'belgeli', kaynak: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }], menzil: 16 },
    { baslik: 'Mezarlar', metin: 'Köyün güneyinde, dizleri karnına çekilmiş biçimde yatırılmış ölüler bulundu. Yakılarak gömülenler de vardı. Buradaki toprak yığınlarının görünüşü temsilîdir.', yer: [-33.4, 2.6, 22.4], duzey: 'belgeli', kaynak: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }], menzil: 18 },
  ],
  gez: { baslangiclar:  {'ayak-izleri': [0.2, -5.2, -2, null, -16]}, baslangic: [-3.4, 22.4, 150], alan: [-44, -28, 12, 34], adim: 0.25 },
  pisir: { boy: 3072, zeminYogun: 0.8 },
  cekim: {
    'yenikapi-koy': { yol: [{ p: [20, 8, 50], b: [-10, 1, 4], a: 40 }, { p: [-0.6, 2.25, 25.6], b: [-8.2, 1.9, 8], a: 42 }, { p: [-2.4, 2.1, 25], b: [-9, 1.9, 8], a: 42 }], sure: 36, gelis: 6 },
    'ayak-izleri': { yol: [{ p: [-1.6, 2.6, -8.5], b: [0, 0.3, 1], a: 40 }, { p: [0.3, 0.98, -3.35], b: [-0.05, 0.28, 0.6], a: 44 }, { p: [0.05, 0.86, -3.0], b: [0, 0.26, 0.9], a: 44 }], sure: 34, gelis: 5 },
  },
  ses: { ruzgar: 0.35, kus: 0.6, ates: 0.2, kalabalik: 0.15, damla: 0.12, cekic: 0 },
  belge: { ozet: 'Kulübelerin boyu, örgüsü ve sırası, dere, bataklık ve ayak izleri kazı raporlarına dayanır. Damın biçimi, giysiler ve köyün geri kalanı benzer Neolitik köylere bakılarak kurulmuştur.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'İstanbul Tarihi, “Istanbul Excavations: the Marmaray and Metro Rail Construction Projects”', url: 'https://istanbultarihi.ist/385-istanbul-excavations-the-marmaray-and-metro-rail-construction-projects-and-the-contributions-of-archeological-recovery-excavations-to-the-urban-history-of-istanbul' }, { ad: 'Z. Kızıltan, M. A. Polat, “The Neolithic at Yenikapı: Marmaray-Metro Project Rescue Excavations”, 2013' }],
    temsili: ['Saz damların biçimi ve duvarların yüksekliği (yalnız tabanlar ve devrilmiş örgü parçaları bulundu)', 'Kulübelerin sayısı ve yerleri', 'Giysiler, saçlar ve takılar (Antik Çağ modellerinden sadeleştirildi)', 'Yetişkinle çocuğun yürüyüşü ve izlerin tek tek yeri', 'Kayık (kazıda yalnız kürekler bulundu)', 'Deri ve balık kurutma sehpaları', 'Bitki örtüsünün yerleri ve arazi'] },
};
