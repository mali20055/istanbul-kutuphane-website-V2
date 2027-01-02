// Severus'un kuşatması, 193–196. X doğu (şehir), −X batı (Roma ordusu), −Z kuzey (Haliç). Sur x = 0'da kuzey-güney uzanır, dış yüzü x = −1,43.
// Heykelin atıldığı yer: korkuluğu yıkılmış perde (z −6…4). Olayı ozel/severus-kusatmasi.ts oynatır.
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const f = rastgele(196), S = 9; // S: seğirdim yolu kotu
const gaus = (x, a, s) => Math.exp(-(((x - a) / s) ** 2));
/** Kuşatmacıların toprak seti (x ≈ −22): arada geçitler var */
const set = (z) => yumusak(z, -44, -41) * (1 - yumusak(z, -12.5, -10)) + yumusak(z, 17, 20) * (1 - yumusak(z, 40, 43));
const h = (x, z) => {
  const duz = yumusak(Math.abs(x), 2.5, 8), uc = yumusak(Math.abs(z), 185, 330);
  let y = 0.5 * (fbm(x / 9, z / 9, 3, 4) - 0.5) * duz + 0.16 * (fbm(x / 1.9, z / 1.9, 2, 7) - 0.5) * duz;
  if (x < 0) {
    y += (0.95 * gaus(x, -22.4, 1.25) - 0.75 * gaus(x, -19.9, 1.0)) * set(z);
    y += 26 * yumusak(-x, 90, 620) * (0.5 + fbm(x / 240, z / 240, 4, 3)) + 1.6 * yumusak(-x, 48, 90) * fbm(x / 40, z / 40, 3, 5);
    for (const [a, b, r] of [[-12.5, 13.5, 1.5], [-26.5, -3, 1.8], [-16.5, -20, 1.6], [-7.2, 20, 1.4]]) { const d = Math.hypot(x - a, z - b) / r; if (d < 2.2) y += 0.2 * gaus(d, 1.15, 0.4) - 0.42 * gaus(d, 0, 0.72); } // taş çukurları
  } else y += 34 * yumusak(x, 26, 210) * (0.62 + 0.7 * (fbm(x / 130, z / 130, 3, 6) - 0.2));
  return kar(y, -15, uc);
};
const ROMA = '2-asker-muhafiz', SEHIRLI = ['1-kole', '2-denizci-hamal', '2-insaat-iscisi', '2-satici-seyyar'];
const duvar = (z) => ({ m: '1/akropol-suru-perde', x: 0, y: 0, z, r: -90 }), kule = (z) => ({ m: '1/akropol-suru-kule', x: -2.25, y: 0, z, r: -90 });
const ONAGER = [[-31, -5.5], [-31, 3.2], [-31.5, 24]], OKLU = [[-22.4, -16.5], [-21.2, 8.5]];
/** Kaplumbağa düzeni: 6 sıra × 6 kişi, yüzleri sura */
const TX = -8.6, TZ = -7.4, TA = 0.93, TE = 0.74, kap = (i, j) => [TX - i * TA + f.ara(-0.03, 0.03), TZ + j * TE + f.ara(-0.02, 0.02), 90 + f.ara(-4, 4)];
export default {
  id: 'severus-kusatmasi', ad: 'Severus’un kuşatması', tarih: 'MS 193–196', odak: [-9, -2], yaricap: 46, yakinMenzil: 46, ortaMenzil: 105,
  gok: { hdr: 'aksam', gunes: { az: 283, yuk: 20, guc: 9.5, renk: '#ffcf98' }, siddet: 0.95, pozlama: 0.62, sis: { renk: '#b9a48c', uzak: 420, tavan: 150 } },
  zemin: { kare: [-60, -46, 12, 50], adim: 0.8, uzak: 1300, buyume: 1.17, h, kat: ['toprak', 'camur', 'ot', 'moloz'], olcek: [3.6, 3.4, 3.2, 2.6],
    agirlik: (x, z, y) => {
      const n = fbm(x / 7, z / 7, 3, 4), n2 = fbm(x / 3, z / 3, 2, 9), dip = yumusak(-x, 1, 2.5) * (1 - yumusak(-x, 4.5, 8.5));
      return [0.8 + 0.5 * n2, 1.5 * yumusak(n, 0.5, 0.68) * (1 - yumusak(-x, 40, 60)), 1.6 * yumusak(-x, 36, 75) * (0.35 + n) + 0.5 * yumusak(n2, 0.62, 0.75) + (x > 6 ? 1.3 : 0), 1.7 * dip * yumusak(n2, 0.35, 0.6)];
    } },
  deniz: { y: -11, dalga: 0.2, yon: 40, tur: 'bogaz' },
  yapilar: (y) => [
    { m: '#severus/perde-yikik', x: 0, y: 0, z: -1, r: -90, lod: 'yakin' }, { m: '#severus/iskele-ic', x: 3.83, y: S, z: -1, r: -90, lod: 'yakin' },
    ...[-11, 9, 19, -28, -38, -48, 36, 46, 56, -65, -75, -85, 73, 83, 93, -102, -112, -122, 110, 120, 130, -139, -149, -159, 147, 157, 167].map(duvar), ...[-19.5, 27.5, -56.5, 64.5, -93.5, 101.5, -130.5, 138.5, -167.5].map(kule),
    ...[-11, 9, 19, -28, -38, 36, 46].map((z) => ({ m: '#severus/basamak', x: -0.6, y: S, z, r: -90, modul: true })),
    ...[['a', -11.5], ['b', 8.6], ['a', 18.4], ['b', -28.5], ['a', -38], ['a', 36], ['b', 47]].map(([k, z], i) => ({ m: '#severus/yara-' + k, x: -1.475, y: 0, z, r: -90, sx: i % 2 ? 1 : -1, golgesiz: true })), ...[['a', -19.5], ['b', 27.5]].map(([k, z]) => ({ m: '#severus/yara-' + k, x: -5.975, y: -0.4, z, r: -90, sx: 0.72 })),
    // koçbaşı sundurması ve ona giden örtülü yol
    { m: '#severus/saca', x: -7.3, y: 0.02, z: -12.9, r: 90, lod: 'yakin' }, ...dizi(6, (i) => ({ m: '3/kusatma-kulesi-ve-siper/ortulu-yol', x: -13.6 - i * 2.95, z: -13 + i * 0.12, r: 90 + f.ara(-2, 2), modul: true })),
    { m: '3/kusatma-kulesi-ve-siper/kule', x: -9.5, z: -36, r: 90 },
    ...dizi(10, (i) => ({ m: '1/philippos-kusatmasi-kazik-cit', x: -52, z: -49 + i * 10 + (i > 5 ? 8.6 : 0), r: 90, modul: true })),
    ...dizi(4, (i) => ({ m: '1/philippos-kusatmasi-kazik-cit', x: -46.4 + i * 10, z: 49.5, r: 180, modul: true })), ...dizi(3, (i) => ({ m: '1/philippos-kusatmasi-kazik-cit', x: -46.4 + i * 10, z: -54, r: 0, modul: true })),
    // merdivenler
    { m: '3/kusatma-kulesi-ve-siper/merdiven-uzun', x: -5.0, z: 8.3, y: 0.1, r: 90, egX: 18.5, lod: 'yakin', gecilir: true }, { m: '3/kusatma-kulesi-ve-siper/merdiven-uzun', x: -5.3, z: 13.1, y: 0.1, r: 88, egX: 19.5, lod: 'yakin', gecilir: true },
    // sur dibi: yığınlar, atılmış heykeller
    { m: '#severus/yigin', x: -3.1, z: -3.9, r: 95 }, { m: '#severus/yigin', x: -3.3, z: 3.7, r: 70, s: 0.9 }, { m: '#severus/yigin', x: -3.0, z: 17.5, r: 100 }, { m: '#severus/yigin', x: -3.2, z: -26.5, r: 80 }, { m: '#severus/yigin', x: -3.4, z: 10.9, r: 30, s: 0.8 }, { m: '0/moloz-dokuntu', x: -5.8, z: 5.4, r: 20 }, { m: '0/moloz-dokuntu', x: -5.6, z: -6.4, r: 130 }, { m: '0/moloz-dokuntu', x: -6.6, z: 15.4, r: 60 },
    { m: '@2-spina-aslan', x: -4.3, z: 6.2, y: 0.45, r: 205, egX: 8, egZ: 76 }, { m: '0/heykel-apollon-tunc', x: -6.0, z: 2.4, y: 0.32, r: 40, egX: -84 }, { m: '@2-zeuxippos-savasci', x: -4.4, z: 15.8, y: 0.3, r: 250, egX: 82 },
    // toprak setin üstünde örgü siperler, sur önünde ayaklı siperler
    ...dizi(14, (i) => ({ m: '3/kusatma-kulesi-ve-siper/orgu-siper', x: -21.7, z: -40 + i * 2.05, r: 90 + f.ara(-4, 4), modul: true })), ...dizi(10, (i) => ({ m: '3/kusatma-kulesi-ve-siper/orgu-siper', x: -21.7, z: 20.4 + i * 2.05, r: 90 + f.ara(-4, 4), modul: true })),
    { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -8.7, z: 7.6, r: 97 }, { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -9.2, z: 10.2, r: 84 }, { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -9.4, z: 18.6, r: 92 }, { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -9.6, z: 21.4, r: 86 }, { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -12, z: -25, r: 92 }, { m: '3/kusatma-kulesi-ve-siper/mantelet-tekerlekli', x: -12.4, z: -27.8, r: 86 },
    ...ONAGER.map(([x, z]) => ({ m: '#severus/onager', x, z, r: 90, lod: 'yakin', modul: false })), ...OKLU.map(([x, z]) => ({ m: '1/philippos-kusatmasi-mancinik', x, z, r: 90 + f.ara(-6, 6), lod: 'yakin' })),
    // ordugâh
    ...dizi(4, (i) => dizi(9, (j) => ({ m: '#severus/cadir', x: -59 - i * 7.6, z: -46 + j * 9.4 + (j > 5 ? 10 : 0) + f.ara(-0.5, 0.5), r: 90 + f.ara(-4, 4), modul: true }))),
    // sur içi: yamaçta evler, tapınak ve tiyatro
    ...serp({ alan: [38, -190, 230, 190], n: 170, ara: 13.5, tohum: 8, uygun: (x, z) => (Math.hypot(x - 150, z + 40) < 60 || Math.hypot(x - 128, z - 70) < 52 ? 0 : 0.8) }).map((p) => ({ m: f.sec(['1/ev-avlulu', '1/ev-pastas', '1/ev7-dar', '1/ev7-yamac', '1/ev-avlulu-ikikat']), x: p.x, z: p.z, r: Math.round(p.u * 3) * 90 + 8, dy: -0.7, lod: 'uzak', modul: true })),
    { m: '1/akropol-tapinagi', x: 152, z: -40, dy: -1, r: 90, lod: 'uzak' }, { m: '2/akropol-tapinaklari-tiyatro', x: 128, z: 70, dy: -3, r: -90, lod: 'uzak' },
  ],
  esya: (y) => [
    ...dizi(26, () => ({ m: f.sec(['#severus/oturma', '#severus/oturma-kirik', '#severus/oturma-kirik']), x: -2.4 - Math.abs(f() + f() - 0.6) * 5.5, z: f.ara(-9, 22), r: f() * 360, egX: f.ara(-11, 11), egZ: f.ara(-11, 11), dy: -0.06 })),
    ...ONAGER.flatMap(([x, z]) => dizi(9, (i) => ({ m: '#severus/tas', x: x - 1.6 + (i % 3) * 0.41, z: z + 2.5 + Math.floor(i / 3) * 0.41, dy: i === 4 ? 0.5 : 0.17, r: f() * 360 }))),
    { m: '#severus/oturma', x: -0.35, y: S, z: -4.6, r: 100 }, { m: '#severus/oturma', x: -0.2, y: S + 0.4, z: -4.65, r: 84 }, { m: '#severus/oturma-kirik', x: 0.5, y: S, z: 3.7, r: 70 }, { m: '#severus/oturma', x: 1.0, y: S, z: 8.2, r: 10 },
    ...dizi(8, (i) => ({ m: '#severus/scutum', x: -6 - f() * 16, z: f.ara(-4, 24), dy: 0.05, r: f() * 360, egX: -88 })), { m: '%1/tasima/okuz-kereste', x: -30.4, z: 40.6, r: 100 }, { m: '3/kusatma-kulesi-ve-siper/orgu-siper', x: -27.9, z: 35.7, dy: 0.28, r: 30, egX: 88 }, { m: '3/kusatma-kulesi-ve-siper/cali-yigini', x: -24.6, z: 39.8, r: 50 }, { m: '3/kusatma-kulesi-ve-siper/merdiven-uzun', x: -17.6, z: 22.4, dy: 0.16, r: 172, egX: 89 }, { m: '3/kusatma-kulesi-ve-siper/merdiven-uzun', x: -16.5, z: 22.9, dy: 0.2, r: 176, egX: 89 },
    ...dizi(3, (i) => ({ m: '3/kusatma-kulesi-ve-siper/cali-yigini', x: [-14.6, -15.2, -24.6][i], z: [19.4, -10.4, 15.2][i], r: i * 70, s: 0.8 })), { m: '3/kusatma-kulesi-ve-siper/cali-yigini', x: -6.3, z: -30.9, r: 15 }, ...dizi(3, (i) => ({ m: '@2-oval-kalkan', x: -7 - f() * 14, z: f.ara(-6, 24), dy: 0.06, r: f() * 360, egX: -86 })),
  ],
  agac: () => [
    ...serp({ alan: [-900, -900, -110, 900], n: 700, ara: 11, tohum: 3, uygun: (x, z) => yumusak(fbm(x / 80, z / 80, 3, 7), 0.44, 0.62) }).map((p) => ({ m: f.sec(['0/mese', '0/fistik-cami-olgun', '0/zeytin', '0/defne-agaccigi']), x: p.x, z: p.z, r: p.a, s: 0.65 + p.u * 0.6, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [30, -200, 240, 200], n: 90, ara: 9, tohum: 12, uygun: () => 0.6 }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/zeytin']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.5, dy: -0.4, lod: 'uzak' })),
  ],
  cim: () => serp({ alan: [-58, -44, -4, 48], n: 5200, ara: 0.36, tohum: 21, uygun: (x, z) => yumusak(fbm(x / 6, z / 6, 3, 14), 0.5, 0.68) * (x > -16 ? 0.35 : 1) }).map((p) => ({ x: p.x, z: p.z, s: 0.55 + p.u * 0.7, t: Math.floor(p.v * 4) })),
  hareketli: [
    { m: '0/atli-heykel', ad: 'heykel', x: 1.6, y: S + 0.6, z: -1, r: -90 }, { m: '@2-senato-athena', ad: 'heykel', x: -4.6, y: 0.5, z: -0.4, r: -90 }, { m: '#severus/kizak', ad: 'kizak', x: 1.6, y: S + 0.43, z: -1, r: -90 },
    { m: '#severus/oturma', ad: 'blok', x: -0.6, y: S, z: 11.4, r: 90 }, { m: '#severus/oturma-kirik', ad: 'blok', x: -0.6, y: S, z: -8.6, r: 90 },
    { m: '#severus/koc', ad: 'koc', x: -7.3, y: 1.32, z: -12.9, r: 90 },
    ...ONAGER.map(([x, z]) => ({ m: '#severus/onager-kol', ad: 'kol', x: x - 0.3, y: h(x, z) + 0.62, z, r: 90 })), ...ONAGER.map(([x, z]) => ({ m: '#severus/tas', ad: 'gulle', x: x - 2.4, y: h(x, z) + 1, z })),
  ],
  aksesuar: {
    kalkan: { m: '#severus/scutum', kemik: 'elSol', yer: [0.03, 0.12, 0.2] },
    pilum: { m: '#severus/kalkan-pilum', kemik: 'govde', yer: [0, 0, -0.04] },
    kOn: { m: '#severus/kap-on', kemik: 'govde', yer: [0, -0.02, 0] }, kSag: { m: '#severus/kap-yan', kemik: 'govde', yer: [0, -0.02, 0] }, kSol: { m: '#severus/kap-yan', kemik: 'govde', yer: [0, -0.02, 0], don: [0, 180, 0] },
    kUst: { m: '#severus/scutum', kemik: 'govde', yer: [0, 0.7, -0.02], don: [-84, 0, 0], kollar: ['ustte', 'ustte'] },
    vexillum: { m: '#severus/vexillum', kemik: 'elSag', yer: [0, 0.02, 0.05] }, signum: { m: '#severus/signum', kemik: 'elSag', yer: [0, 0.02, 0.05] },
    yay: { sekil: 'yay', kemik: 'elSol' }, tas: { sekil: 'taskiri', kemik: 'elSag' }, kazma: { sekil: 'kazma', kemik: 'elSag' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, tepelik: { m: '#severus/tepelik', kemik: 'bas', yer: [0, 0.01, -0.01] },
  },
  kalabalik: (y) => {
    const on = [], sag = [], sol = [], ust = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) (i === 0 ? on : j === 5 ? sag : j === 0 ? sol : ust).push(kap(i, j));
    const nob = (x0, z0, sr, sn, dx, dz) => dizi(sr, (i) => dizi(sn, (j) => [x0 - i * dx + f.ara(-0.12, 0.12), z0 + j * dz + f.ara(-0.12, 0.12), 90 + f.ara(-9, 9)])).flat();
    return [
      { ad: 'kapOn', kim: ROMA, yerler: on, yap: 'tut', aksesuar: ['kOn'], tohum: 1 }, { ad: 'kapSag', kim: ROMA, yerler: sag, yap: 'tut', aksesuar: ['kSag'], tohum: 2 }, { ad: 'kapSol', kim: ROMA, yerler: sol, yap: 'tut', aksesuar: ['kSol'], tohum: 3 }, { ad: 'kapUst', kim: ROMA, yerler: ust, yap: 'tut', aksesuar: ['kUst'], tohum: 4 },
      // sur dibinde kazma sallayanlar: heykel devrilirken kaçar
      { ad: 'lagimci', kim: [ROMA, '2-insaat-iscisi'], n: 6, yol: [[-2.6, -0.9], [-6.2, -0.2], [-10.8, 2.2], [-13.6, 3.0]], sira: 3, yay: 1.15, aralik: 0.7, bas: 0.1, dongu: 'gitgel', hiz: 2.6, yap: 'vur', klipler: ['vur', 'kos', 'yuru', 'dur', 'egil'], aksesuar: ['kazma'], tohum: 9 },
      // hücum edip çekilen manga
      { ad: 'hucum', kim: ROMA, n: 9, yol: [[-27, 0.4], [-19, 1.2], [-10.6, 0.2]], sira: 3, yay: 1.2, aralik: 2.1, dongu: 'gitgel', hiz: 2.3, yap: 'kos', aksesuar: ['kalkan'], tohum: 10 }, { ad: 'hucum2', kim: ROMA, n: 10, yol: [[-36, 15.6], [-24, 16.6], [-15, 17.4], [-7.8, 14.8]], yay: 0.9, dongu: 'gitgel', hiz: 2.1, yap: 'kos', aksesuar: ['kalkan'], tohum: 11 },
      { ad: 'kocbasi', kim: [ROMA, '2-insaat-iscisi'], yerler: dizi(4, (i) => [[-10.9 + i * 1.7, -14.0, 90, 0.1], [-10.9 + i * 1.7, -11.8, 90, 0.1]]).flat(), yap: 'kurek', tohum: 12 },
      { ad: 'merdivenci', kim: ROMA, yerler: [[-4.35, 8.3, 90, 1.7], [-3.15, 8.3, 90, 5.0], [-4.5, 13.1, 88, 2.1]], yap: 'kurek', aksesuar: ['kUst'], oran: 0.7, tohum: 14 },
      { ad: 'merdivenalti', kim: ROMA, yerler: [[-6.1, 7.6, 80], [-6.4, 8.9, 100], [-7.2, 12.4, 80], [-6.3, 13.8, 95], [-7.3, 13.9, 90]], yap: 'tut', aksesuar: ['kUst'], tohum: 15 },
      { ad: 'okcu', kim: ['1-trak-peltast', ROMA], yerler: [[-9.9, 7.5, 74], [-10.2, 10.3, 78], [-10.7, 18.8, 96], [-10.9, 21.3, 84], [-13.2, -25.1, 90], [-13.5, -27.6, 84], ...dizi(8, (i) => [-23.0, -36.5 + i * 2.9 + f.ara(-0.4, 0.4), 90 + f.ara(-8, 8)]), ...dizi(6, (i) => [-23.0, 21.6 + i * 3.1 + f.ara(-0.4, 0.4), 90 + f.ara(-8, 8)])], yap: 'nisan', aksesuar: ['yay'], tohum: 16 },
      // Kumandan, sancaklar, haberciler
      { ad: 'yuzbasi', kim: ROMA, aksesuar: ['tepelik'], yerler: [[-14.6, 6.9, 128], [-38.2, -19, 90], [-26.2, 12.6, 100]], yap: 'dur', klipler: ['alkis'], tohum: 17 },
      { ad: 'sancaktar', kim: ROMA, yerler: [[-15.9, 5.3, 110], [-37.4, -12.6, 92]], yap: 'dur', aksesuar: ['vexillum'], tohum: 18 }, { ad: 'signifer', kim: ROMA, yerler: [[-17.4, 4.4, 104], [-37.4, -11.3, 92], [-13.8, -9.6, 90]], yap: 'dur', aksesuar: ['signum'], tohum: 19 },
      // yedekte bekleyen bölükler
      { ad: 'yedek1', kim: ROMA, yerler: nob(-37.8, -30.5, 4, 10, 1.25, 1.05), yap: 'dur', aksesuar: ['pilum'], tohum: 20 }, { ad: 'yedek2', kim: ROMA, yerler: nob(-16.4, -3.6, 3, 7, 1.2, 1.0).map(([x, z, r]) => [x, z - 18, r]), yap: 'dur', aksesuar: ['pilum'], tohum: 21 }, { ad: 'yedek3', kim: ROMA, yerler: nob(-38, 21, 4, 9, 1.25, 1.05), yap: 'dur', aksesuar: ['pilum'], tohum: 22 },
      { ad: 'kol', kim: ROMA, n: 36, yol: [[-94, 10.4], [-52, 10.4], [-44, 10.6], [-36, 12.0], [-34.4, 16], [-34.8, 31], [-39, 36.5], [-46, 33], [-47, 17], [-52, 7.4], [-94, 7.0]], sira: 2, yay: 0.95, aralik: 1.5, dongu: 'sar', hiz: 1.15, bas: 36, aksesuar: ['pilum'], tohum: 23 },
      // taş atarların ve ok atarların başındakiler
      ...ONAGER.map(([x, z], i) => ({ ad: `topcu${i}`, kim: [ROMA, '2-insaat-iscisi', '1-trak-peltast'], yerler: [[x - 2.75, z - 0.75, 92], [x - 2.8, z + 0.75, 88], [x - 0.5, z + 1.75, 200], [x - 1.0, z - 1.9, 60]], yap: 'cek', klipler: ['cek', 'dur', 'egil', 'alkis'], tohum: 30 + i })),
      { ad: 'oklular', kim: [ROMA, '1-trak-peltast'], yerler: OKLU.flatMap(([x, z]) => [[x - 1.75, z + 0.1, 90], [x - 1.2, z + 1.35, 110], [x - 2.2, z - 1.2, 80]]), yap: 'tut', tohum: 33 },
      { ad: 'tasiyan', kim: ['2-insaat-iscisi', '1-trak-peltast'], n: 10, yol: [[-48, 4], [-33.6, 6.5], [-33.8, -2.6], [-46, -6]], yay: 0.5, dongu: 'gitgel', hiz: 0.95, aksesuar: ['tas'], oran: 0.9, tohum: 34 },
      { ad: 'dusen', kim: ROMA, yerler: [[-6.9, 4.6, 200], [-5.2, -7.9, 60], [-8.4, 15.4, 300], [-10.4, 1.4, 150], [-6.8, -22.5, 20]], yap: 'dus', tohum: 35 },
      { ad: 'yarali', kim: ROMA, yerler: [[-25.6, 24.6, 180], [-26.4, 28.2, 20]], yap: 'dus', tohum: 36 }, { ad: 'bakan', kim: '1-trak-peltast', yerler: [[-26.6, 24.2, 80], [-25.3, 28.0, 250]], yap: 'egil', tohum: 37 },
      { ad: 'usta', kim: ['2-insaat-iscisi', '1-trak-peltast'], yerler: [[-27.4, 37.2, 200], [-29.9, 36.6, 120], [-28.4, 34.4, 10], [-25.2, 35.6, 260]], yap: 'vur', aksesuar: ['cekic'], tohum: 39 },
      { ad: 'ordugah', kim: [ROMA, '2-insaat-iscisi', '1-trak-peltast'], n: 22, alan: [-86, -40, -55, 40], yap: 'yuru', tohum: 38 },
      // Sur üstü: heykeli itenler (olay betiği yürütür), taş ve heykel taşıyanlar, okçular
      { ad: 'iten', kim: SEHIRLI, yerler: [[3.8, -1.45, -90, S], [3.8, -0.55, -90, S], [2.9, -2.25, -80, S], [2.9, 0.25, -100, S], [4.3, -1.0, -90, S]], yap: 'kurek', klipler: ['kurek', 'yuru', 'alkis', 'dur'], tohum: 50 },
      { ad: 'gozcu', kim: ['1-hoplit', '2-insaat-iscisi'], yerler: [[-0.75, -4.05, -120, S], [-0.8, 2.35, -70, S], [0.5, -4.4, -110, S], [-0.6, 3.1, -60, S]], yap: 'alkis', klipler: ['alkis', 'dur'], tohum: 51 },
      { ad: 'atan', kim: SEHIRLI, yerler: [-7.9, -9.8, -12.1, -14, 5.9, 8.1, 10.6, 12.1, 14.2, 18.1, 21.9, -26.1, -29.9, 34.1, 40].map((z) => [-0.62, z + 0.0, -90 + f.ara(-14, 14), S + 0.45]), yap: 'vur', aksesuar: ['tas'], tohum: 52 },
      { ad: 'suroku', kim: ['1-hoplit', '1-hoplit', '2-denizci-hamal'], yerler: [-6.6, -11, -24.6, -28, -33, -37.9, -44, -50, 4.4, 7.1, 9.2, 16, 20, 23, 33, 37, 43, 48].map((z) => [-0.62, z, -90 + f.ara(-12, 12), S + 0.45]), yap: 'nisan', aksesuar: ['yay'], tohum: 53 },
      { ad: 'surdaki', kim: ['2-kadin-yoksul', ...SEHIRLI], n: 26, yol: [[0.75, -50, S], [0.75, 48, S]], yay: 0.25, dongu: 'gitgel', hiz: 0.9, aksesuar: ['tas'], oran: 0.75, tohum: 54 },
    ];
  },
  hava: [
    { tur: 'duman', yerler: [[24, 6, -14], [62, h(62, -46) + 3, -46], [96, h(96, 34) + 3, 34], [70, h(70, -110) + 3, -110]], n: 30, boyut: [4, 24], omur: 22, hiz: 3.4, yogun: 0.7, koz: 0.3, renk: '#4a4038', ruzgar: [-0.5, 0, 0.9] },
    { tur: 'duman', ad: 'kule-duman', yerler: [[-9.5, 9.6, -36], [-6.6, 1.2, -31.2]], n: 30, boyut: [1.1, 7.5], omur: 13, hiz: 2.5, yogun: 0.7, koz: 0.9, renk: '#2e2824', ruzgar: [0.35, 0, 1.1] }, { tur: 'ates', yerler: [[-9.5, 10.7, -36], [-11.0, 11.0, -34.8], [-7.9, 11.0, -37.2], [-6.3, 0.5, -30.9]], boy: 3.1, parlak: 3.6 },
    { tur: 'duman', yerler: [[-6.4, 0.3, -9.2], [-11.8, 0.2, 14.6]], n: 14, boyut: [0.3, 2.4], omur: 7, hiz: 0.95, yogun: 0.42, koz: 0.8, renk: '#5a5048', ruzgar: [0.4, 0, 0.7] }, { tur: 'ates', yerler: [[-6.4, 0.15, -9.2], [-11.8, 0.0, 14.6]], boy: 0.7 },
    { tur: 'duman', ad: 'savas-tozu', yerler: [[-5, 0.4, -20], [-6, 0.3, 24], [-13, 0.3, -31], [-15, 0.3, -17]], n: 10, boyut: [1.8, 7], omur: 12, hiz: 0.4, yogun: 0.3, renk: '#a8906e', ruzgar: [0.3, 0, 0.5] },
    { tur: 'duman', yerler: [[-62, -20], [-70, 24], [-66, 2], [-78, -36]], n: 12, boyut: [0.3, 3.2], omur: 10, hiz: 1.2, yogun: 0.32, koz: 0.4, ruzgar: [0.4, 0, 0.6] }, { tur: 'ates', yerler: [[-62, -20], [-70, 24], [-66, 2], [-78, -36]], boy: 0.6 },
    { tur: 'duman', ad: 'dusus-tozu', yerler: [[-4.7, 0.2, -1.0], [-5.6, 0.1, 0.4], [-4.0, 0.1, -2.4], [-6.4, 0.1, -1.6]], n: 16, boyut: [1.2, 5.6], omur: 3.4, hiz: 1.7, yogun: 0.8, renk: '#b39b78', ruzgar: [-0.5, 0, 0.35], gizle: true },
    { tur: 'duman', ad: 'blok-tozu', yerler: [[-3.4, 0.2, 11.4]], n: 10, boyut: [0.4, 1.7], omur: 1.7, hiz: 0.8, yogun: 0.6, renk: '#b39b78', ruzgar: [-0.5, 0, 0.3], gizle: true }, { tur: 'duman', ad: 'blok-tozu', yerler: [[-3.4, 0.2, -8.6]], n: 10, boyut: [0.4, 1.7], omur: 1.7, hiz: 0.8, yogun: 0.6, renk: '#b39b78', ruzgar: [-0.5, 0, 0.3], gizle: true },
    { tur: 'toz', kutu: [-26, 0.2, -22, 0, 9, 22], n: 500, boy: 0.014 },
    { tur: 'ok', nereden: [-24, 1.8, -36, -22, 2, 40], nereye: [-1.6, 6, -30, 0.5, 10.4, 34], n: 40, kavis: 3.4, omur: 1.5, ara: 4.5, renk: '#6a5238' }, { tur: 'ok', nereden: [-1.4, 10.2, -40, -0.6, 10.6, 44], nereye: [-22, 0.3, -30, -7, 0.6, 34], n: 36, kavis: 1.5, omur: 1.25, ara: 4, renk: '#6a5238' }, { tur: 'ok', nereden: [-1.4, 10.4, -30, -0.8, 10.8, 30], nereye: [-20, 0.3, -30, -8, 0.8, 26], n: 7, kavis: 2.2, omur: 1.7, ara: 6, renk: '#ff9a3c', parlak: 7, boy: 0.5 },
    { tur: 'ok', kure: true, boy: 0.11, nereden: [-1.6, 10.2, -15, -1.4, 10.8, 22], nereye: [-7.5, 0.1, -16, -3, 0.4, 22], n: 14, kavis: 0.9, omur: 1.25, ara: 5, renk: '#d8c8a8' },
    { tur: 'kus', yer: [20, 46, -40], r: 60, n: 12, boy: 0.7 },
  ],
  bilgi: [
    { baslik: 'Surdan düşen heykel', metin: 'Cassius Dio’ya göre düşman sura her yüklendiğinde şehirliler tiyatrolardan söktükleri taşları, bütün hâlinde bronz atları ve bronz heykelleri aşağı attı. Hangi heykellerin atıldığını yazmaz; buradakiler temsilîdir.', yer: [-6.2, 2.2, 0.8], duzey: 'belgeli', kaynak: [{ ad: 'Cassius Dio 75.12', url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/75*.html' }], menzil: 18 },
    { baslik: 'Tiyatronun taşları', metin: 'Sur dibindeki oyuk yüzlü mermerler oturma sıralarıdır. Üç yıl süren kuşatmada şehirde her şey tükenince tiyatroların taşları da atıldı; evlerin kirişleri de gemi yapımına gitti.', yer: [-4.6, 1.4, 11.4], duzey: 'belgeli', kaynak: [{ ad: 'Cassius Dio 75.12' }], menzil: 14 },
    { baslik: 'Sur', metin: 'Dio surun dışının kalın, dört köşe taşlarla örüldüğünü, taşların tunç levhalarla kenetlendiğini anlatır. Üstte korunaklı bir yol, dışarı taşan büyük kuleler vardı. Bu surdan görünür bir parça kalmadı; buradaki biçim aynı çağların benzer surlarından alındı.', yer: [-6.6, 3.4, -18.6], duzey: 'tahmin', kaynak: [{ ad: 'Cassius Dio 75.10' }], menzil: 20 },
    { baslik: 'Yankılanan yedi kule', metin: 'Cassius Dio, Trakya Kapısı’ndan denize inen yedi kulenin “konuştuğunu” kendi kulağıyla duyduğunu yazar: İlk kuleye biri seslenince ses öbürlerine sırayla geçer, yedisinde de yankılanırdı. Dio surları hem ayaktayken hem yıkıldıktan sonra görmüştü.', yer: [-9.5, 4.2, 26], duzey: 'belgeli', kaynak: [{ ad: 'Cassius Dio 75.14' }], menzil: 20 },
    { baslik: 'Tek kollu taş atar', metin: 'Burulmuş sinir demetinin gücüyle taş fırlatan bu makineyi Roma mühendisleri kullanırdı. Şehrin içinde de benzerleri vardı: Onları kuran Nikaialı mühendis Priskos’u Severus, ustalığı için öldürtmedi, yanına aldı.', yer: [-31, 2.9, 3.2], duzey: 'tahmin', kaynak: [{ ad: 'Cassius Dio 75.11' }, { ad: 'Şamlı Apollodoros, Kuşatma Sanatı' }], menzil: 16 },
    { baslik: 'Koçbaşı', metin: 'Askerler üstü ham deriyle örtülü sundurmanın altında ucu tunç kirişi sallayıp surun dibine vurur. Dio bu kuşatma için koçbaşından söz etmez; sundurma dönemin tariflerine göre temsilî olarak yerleştirildi.', yer: [-12.6, 2.9, -11], duzey: 'temsili', kaynak: [{ ad: 'Şamlı Apollodoros, Kuşatma Sanatı' }], menzil: 14 },
  ],
  gez: { baslangic: [-18.2, 11.2, 128], alan: [-49, -40, -2.2, 42], adim: 0.25 },
  pisir: { zeminYogun: 0.8 },
  cekim: {
    'severus-kusatma': {
      yol: [{ p: [-46, 15, 38], b: [-2, 5, -6], a: 40 }, { p: [-17.4, 2.7, 13.2], b: [-1.4, 5.0, -4.2], a: 45 }, { p: [-16.2, 2.4, 10.6], b: [-1.6, 5.2, -4.0], a: 45 }, { p: [-14.2, 2.1, 8.4], b: [-1.6, 5.4, -3.6], a: 47 }],
      dar: [{ p: [-40, 13, 32], b: [-2, 5, -4], a: 46 }, { p: [-16.6, 2.5, 11.4], b: [-2.6, 5.2, -2.6], a: 54 }, { p: [-15, 2.2, 9], b: [-2.6, 5.4, -2.4], a: 54 }],
      sure: 34, gelis: 5.5 },
  },
  ses: { kalabalik: 0.5, tezahurat: 0.35, ates: 0.35, kilic: 0.3, ruzgar: 0.3, davul: 0.25, cekic: 0.2 },
  belge: { ozet: 'Byzantion’un üç yıla yakın süren kuşatması. Sahne, olayları yaşayan kuşağın tarihçisi Cassius Dio’nun anlattığı bir sahneyi kurar: Savunanlar tiyatronun taşlarını ve bronz heykelleri surdan aşağı atıyor.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Cassius Dio, Roma Tarihi 75.10–14', url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/75*.html' }, { ad: 'Şamlı Apollodoros, Kuşatma Sanatı (kuşatma makineleri)' }],
    temsili: ['Surun biçimi (benzer çağların surlarından)', 'Kuşatma makinelerinin türü ve yeri', 'Yanan kule', 'Atılan heykellerin hangileri olduğu', 'Askerlerin giysisi (geç Roma örneğinden uyarlandı)', 'Arazinin yükseltisi, ordugâhın yeri'] },
  ozel: 'severus-kusatmasi',
};
