// Theodosius surları, 447 baharı, Rhegion Kapısı (Mevlanakapı) çevresi. X doğu (şehir), −X batı (Trakya), sur kuzey-güney uzanır, +Z güney.
// Güneyi (Z > 24) ayakta: hendek, dış sur, iç sur. Kuzeyi (Z −86…24) onarımda: yıkık kule, gedik, iskeleler, vinç. Modeller: modeller/surlar-447.
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const ZP = 2.9, ZD = -2.4, ZH = -10.4, G = 44; // peribolos, dış arazi, hendek dibi; kapının Z'si
const f = rastgele(447), M = '#surlar-447/', S = (ad, z = 0, lod = 'yakin', ek = {}) => ({ m: M + ad, x: 0, y: 0, z, r: -90, lod, ...ek });
const tumsek = (x, z, s, b = 1) => (fbm(x / 7, z / 7, 3, s) - 0.5) * b;
const h = (x, z) => {
  const kapi = 1 - yumusak(Math.abs(z - G), 3, 4), gedik = yumusak(z, -73.5, -70.5) * (1 - yumusak(z, -64.5, -62));
  if (x < -62.65) { // Trakya: dalgalı otlak; yol düz iner
    const d = -62.7 - x, yol = 1 - yumusak(Math.abs(z - G), 3.4, 9);
    return kar(ZD + yumusak(d, 6, 60) * (tumsek(x, z, 3, 0.5) + 2.2 * (fbm(x / 60, z / 60, 3, 5) - 0.45)) + yumusak(d, 40, 700) * (6 + 34 * fbm(x / 330, z / 330, 4, 8)), ZD + yumusak(d, 30, 700) * 24, yol * (1 - yumusak(d, 120, 420)));
  }
  if (x < -41.65 && x > -61.75) return ZH + tumsek(x, z, 11, 0.9) + 0.6 * yumusak(Math.abs(x + 51.7), 6, 10);
  if (x <= -61.75) return ZD;
  if (x < -40.8) return ZD;
  if (x < -19.65) { // hendekle dış sur arası; kapı önünde yol dış kapıya tırmanır
    const y = ZD + tumsek(x, z, 13, 0.35) * yumusak(x, -40, -37) * (1 - yumusak(x, -24, -22)), r = kar(ZD, 2.75, yumusak(x, -40.2, -21.5) * 0.35 + 0.65 * Math.min(1, Math.max(0, (x + 40.2) / 18.7)));
    return kar(y, r, kapi);
  }
  if (x < 1.4) { const y = ZP + (tumsek(x, z, 17, 0.3) + tumsek(x * 2.6, z * 2.6, 19, 0.12)) * (1 - kapi) * yumusak(x, -17, -15.5); return kar(y, kar(ZP, 0, yumusak(x, -2, 11)), Math.max(kapi, gedik)); }
  const ic = kar(0, kar(ZP, 0, yumusak(x, -2, 11)), Math.max(kapi, gedik)), d = x - 12;
  return (x < 2.4 && !gedik && !kapi ? 0 : ic) + yumusak(d, 0, 14) * tumsek(x, z, 23, 0.4) + yumusak(d, 20, 500) * (3 + 26 * fbm(x / 260, z / 260, 4, 31)) * (1 - 0.5 * yumusak(20 - Math.abs(z - G), 0, 12));
};
// Örülen perdenin basamakları (build.py ile aynı): [zKuzey, zGüney, üst kot]
const B = [[-20, -13.5, 7.9], [-25.5, -20, 7.05], [-31, -25.5, 6.2], [-37, -31, 5.55], [-44.5, -37, 4.7]];
const ustu = (z) => (B.find(([a, b]) => z >= a && z < b)?.[2] ?? 5) - 0.36;
// Takımların renkleri: mavi ve yeşil tunikli figürler ağırlıkta, aralarında renksiz giysili işçiler
const isci = ['2-insaat-iscisi', '2-sutuncu', '2-denizci-hamal'], mavi = ['2-zanaatkar-dukkanci', '2-zanaatkar-dukkanci', '2-insaat-iscisi'], yesil = ['2-hipodrom-surucu', '2-hipodrom-surucu', '2-denizci-hamal'];
const MAVI = '#eef1ff', YESIL = '#f2fbe8';
const K = {
  millingen: { ad: 'A. van Millingen, Byzantine Constantinople: The Walls of the City, 1899', url: 'https://www.gutenberg.org/ebooks/61475' },
  legacy: { ad: 'The Byzantine Legacy, Theodosian Walls', url: 'https://www.thebyzantinelegacy.com/theodosian-walls' },
  livius: { ad: 'Livius, Constantinople: Theodosian Walls', url: 'https://livius.org/articles/place/constantinople-istanbul/constantinople-photos/constantinople-theodosian-walls' },
  wiki: { ad: 'Wikipedia, Walls of Constantinople', url: 'https://en.wikipedia.org/wiki/Walls_of_Constantinople' },
  deprem: { ad: 'Wikipedia, 447 Constantinople earthquake', url: 'https://en.wikipedia.org/wiki/447_Constantinople_earthquake' },
};
// Taş arabalarının yolu: Trakya yolu, hendek köprüsü, dış kapı, iki sur arası, yıkıntının önü, gedikten şehre
const ARABA_YOLU = [[-210, G + 5], [-90, G - 0.6], [-62, G - 1.1, -2.28], [-41.4, G - 1.1, -2.28], [-21.5, G - 0.5], [-16, G - 1.2, ZP], [-13.2, G - 8, ZP], [-14.0, 0], [-14.0, -30], [-14.3, -52], [-10.5, -63], [-3, -67.4], [12, -67.6], [90, -62]].map(([x, z, y]) => [x, z, y ?? h(x, z)]);
export default {
  id: 'kara-surlari-447', ad: 'Altmış günde onarılan surlar', tarih: '447 baharı', odak: [-14, 0], yaricap: 95, yakinMenzil: 90, ortaMenzil: 220,
  gok: { hdr: 'gunduz', gunes: { az: 204, yuk: 40, guc: 11, renk: '#ffe0b4' }, siddet: 0.85, pozlama: 0.58, sis: { renk: '#bccad6', uzak: 1900, tavan: 260 } },
  zemin: {
    kare: [-80.7, -128, 27.3, 150], adim: 1, uzak: 1900, buyume: 1.17, h, kat: ['cayir', 'moloz', 'toprak', 'orman'], olcek: [3.4, 4.2, 3.2, 2.8], // çayır, yeşil taşlı otlak, çıplak toprak, çakıllı moloz
    agirlik: (x, z) => {
      const n = fbm(x / 6, z / 6, 3, 4), n2 = fbm(x / 17, z / 17, 3, 9), n3 = fbm(x / 70, z / 70, 3, 14), yol = 1 - yumusak(Math.abs(z - G) + (n - 0.5) * 1.6, 2.4, 3.8);
      if (x > -61.7 && x < -41.7) return [0.5 + n * 0.5, 0.35 + n2 * 1.3, Math.max(0, n - 0.45) * 1.6, 0.05];
      if (x > -17.5 && x < 8) { // şantiye: çiğnenmiş toprak, yıkıntı çevresinde moloz; güneyde ot
        const san = yumusak(z, -96, -86) * (1 - yumusak(z, 12, 36)), mol = Math.max(0, 1 - Math.hypot((x + 7) / 9, (z + 52) / 13)) * 1.8 + Math.max(0, 1 - Math.hypot((x - 1) / 9, (z + 68) / 9)) * 1.6, iz = 1 - yumusak(Math.abs(x + 13.6) + (n - 0.5) * 2, 1.4, 3);
        return [Math.max(0, (1 - san) * (0.4 + n) - iz * 0.6) + san * Math.max(0, n2 - 0.5) * 1.2, (1 - san) * (0.2 + n2) + san * Math.max(0, 0.42 - n2) * 0.8, 0.3 + san * 0.8 + iz * 0.6, mol * (0.5 + n) + san * (0.12 + Math.max(0, n - 0.5) * 1.6) + yol * 1.6];
      }
      return [Math.max(0, 0.3 + n * 0.7 - yol * 2), Math.max(0, 0.15 + n2 * 0.9 + n3 * 0.7 - yol * 2), 0.12 + Math.max(0, n3 - 0.5) * 1.6 + yol * 0.9, Math.max(0, n - 0.74) + yol * 1.3];
    },
  },
  yapilar: () => [
    S('kapi', G), S('ic-onarim'), S('dis-onarim'), S('ic-iskele'), S('dis-iskele'), S('kopru', G),
    S('kesit-a', 92), S('kesit-b', 148), S('kesit-a', 204, 'orta'), S('kesit-b', 260, 'orta'),
    S('kesit-a', -114), S('kesit-b', -170, 'orta'), S('kesit-a', -226, 'orta'), S('kesit-b', -282, 'uzak'), S('kesit-a', -338, 'uzak'), S('kesit-b', -394, 'uzak'), S('kesit-a', -450, 'uzak'), S('kesit-b', -506, 'uzak'),
    { m: M + 'vinc', x: -7.8, z: -31.9, y: ZP, r: 90 }, { m: M + 'rampa', x: -8.2, z: -22, y: ZP, r: -90 },
    // Şehir yanı: seyrek evler ve bahçeler (iki sur arası 5. yüzyılda büyük ölçüde boştu)
    { m: '2/villa-suburbana-ciftlik', x: 58, z: -78, r: -70, lod: 'orta' }, { m: '2/ev7-avlu', x: 40, z: 62, r: -90, lod: 'orta' }, { m: '2/ev7-almasik', x: 34, z: 28, r: -100, lod: 'orta' }, { m: '2/ev7-almasik', x: 86, z: -52, r: -60, lod: 'orta' }, { m: '2/domus', x: 120, z: 20, r: -90, lod: 'uzak' },
    { m: '2/villa-suburbana', x: -290, z: 130, r: 60, lod: 'uzak' }, { m: '2/villa-suburbana-ciftlik', x: -240, z: -60, r: 100, lod: 'uzak' },
  ],
  esya: () => [
    { m: M + 'tas-istif-a', x: -8.6, z: -9.4, r: 24 }, { m: M + 'tas-istif-b', x: -10.6, z: -19.6, r: 78 }, { m: M + 'tas-istif-a', x: -9.4, z: -38.4, r: 20 }, { m: M + 'tas-istif-b', x: -15.7, z: -11, r: 89 }, { m: M + 'tas-istif-a', x: -15.6, z: -44, r: 93 }, { m: M + 'tas-istif-a', x: -4.2, z: -79, r: 60 },
    { m: M + 'harc', x: -5.4, z: -5.8, r: 80 }, { m: M + 'harc', x: -15.7, z: -26.5, r: 91 }, { m: M + 'kereste', x: -15.2, z: 3.4, r: 90 }, { m: M + 'kereste', x: -3.4, z: -48 + 70, r: 88 },
    { m: M + 'tas-iri', x: -1.6, y: 4.62, z: -31.9, r: 90 }, ...[[-3.2, -11.2, 20], [-3.5, -12.7, 98], [-2.2, -12.1, 60], [-15.7, -20.4, 10], [-15.6, -32.4, 80], [-15.7, -33.6, 95]].map(([x, z, r]) => ({ m: M + 'tugla-istif', x, z, r })), { m: '@2-su-teknesi', x: -7.6, z: -3.2, r: 30 }, { m: '@2-kirec-harci', x: -8.7, z: -5.4, r: 200 },
    { m: '@2-tasci-sehpa', x: -12.0, z: -6.2, r: 60 }, { m: '@2-tas-kizagi', x: -10.6, z: -33, r: 170 }, { m: '@2-amfora-sepeti', x: -15.9, z: -4.6, r: 30 }, { m: '!0-kova-ahsap', x: -7.0, z: -7.9, r: 0 }, { m: '!0-kova-ahsap', x: -4.1, z: -8.4, r: 60 }, { m: '!0-sepet-hasir', x: -8.1, z: -8.0, r: 0 }, { m: '!0-sepet-hasir', x: -5.2, z: -10.5, r: 0 },
    ...dizi(30, () => ({ m: M + 'dokuntu', x: f.ara(-11, 0), z: f.ara(-82, -42), r: f() * 360, s: f.ara(0.6, 1.2) })), ...dizi(12, () => ({ m: M + 'dokuntu', x: f.ara(-16.6, -1), z: f.ara(-40, 2), r: f() * 360, s: f.ara(0.5, 0.8) })),
    { m: M + 'direk', x: -18.2, z: -30.2, y: 3.5 }, { m: M + 'direk', x: -18.2, z: -3.4, y: 4.6 }, { m: M + 'direk', x: -1.95, z: -14.6, y: ZP + 2 }, { m: M + 'direk', x: -1.95, z: -43.4, y: ZP + 1.4 },
  ],
  agac: () => [
    ...serp({ alan: [-760, -700, -120, 760], n: 190, ara: 18, tohum: 3, uygun: (x, z) => (Math.abs(z - G) < 16 ? 0 : yumusak(fbm(x / 90, z / 90, 3, 7), 0.44, 0.62) * yumusak(-x, 110, 260)) }).map((p) => ({ m: f.sec(['0/mese', '0/mese', '0/zeytin', '0/fistik-cami-olgun']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.35 })),
    ...serp({ alan: [24, -240, 420, 300], n: 120, ara: 10, tohum: 5, uygun: (x, z) => (Math.abs(z - G) < 9 || Math.hypot(x - 58, z + 78) < 20 || Math.hypot(x - 38, z - 50) < 20 ? 0 : yumusak(fbm(x / 60, z / 60, 3, 9), 0.4, 0.6)) }).map((p) => ({ m: f.sec(['0/zeytin', '0/ayva-cicekli', '0/ayva-cicekli', '0/servi-olgun', '0/fistik-cami-olgun']), x: p.x, z: p.z, r: p.a, s: 0.75 + p.u * 0.35 })),
    ...serp({ alan: [-80, -120, -63.5, 150], n: 34, ara: 4, tohum: 8, uygun: (x, z) => (Math.abs(z - G) < 7 ? 0 : 0.6) }).map((p) => ({ m: f.sec(['0/alcak-cali', '0/ot-obek', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.5 + p.u * 0.5 })),
    ...serp({ alan: [-60.5, -120, -43, 170], n: 90, ara: 2.6, tohum: 18, uygun: (x, z) => (Math.abs(z - G) < 5 ? 0 : 0.6) }).map((p) => ({ m: f.sec(['0/ot-obek', '0/alcak-cali', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.6 })),
  ],
  cim: () => [
    ...serp({ alan: [-80, 52, -62.9, 104], n: 5600, ara: 0.28, tohum: 21, uygun: (x, z) => (Math.abs(z - G) < 3.6 ? 0.02 : yumusak(fbm(x / 6, z / 6, 3, 4), 0.3, 0.55)) }),
    ...serp({ alan: [-60, 48, -43.5, 112], n: 2400, ara: 0.4, tohum: 25, uygun: (x, z) => yumusak(fbm(x / 17, z / 17, 3, 9), 0.4, 0.65) }),
    ...serp({ alan: [-40, 48, -22, 130], n: 900, ara: 0.5, tohum: 22, uygun: (x, z) => yumusak(fbm(x / 6, z / 6, 3, 4), 0.35, 0.6) }),
    ...serp({ alan: [-16.6, -84, -0.6, 24], n: 900, ara: 0.4, tohum: 23, uygun: (x, z) => yumusak(fbm(x / 17, z / 17, 3, 9), 0.6, 0.75) * 0.8 }),
  ].map((p) => ({ x: p.x, z: p.z, s: 0.6 + p.u * 0.8, t: Math.floor(p.v * 4) })),
  hareketli: [
    ...['kereste', 'zahire', 'kereste', 'kereste', 'sandik'].map((t, i) => ({ m: '%2/tasima/plaustrum-' + t, ad: 'kagni', x: 0, y: 0, z: 0, yol: ARABA_YOLU, hiz: 0.8, bas: 84 + i * 80 })), { m: M + 'boyunduruk', ad: 'boyunduruk', x: 0, y: ZP, z: 20, gizle: true },
    { m: M + 'cark', ad: 'cark', x: -10.2, y: ZP + 3.05, z: -31.9, r: 90 }, { m: M + 'kanca', ad: 'kanca', x: -1.6, y: 6, z: -31.9, r: 90 }, { m: M + 'tas-iri', ad: 'vinc-tas', x: -1.6, y: 6, z: -31.9, r: 90 }, { m: M + 'ip', ad: 'ip', x: -1.6, y: 6, z: -31.9 }, { m: M + 'tas', ad: 'zincir-tas', x: -9, y: ZP, z: -11 },
  ],
  aksesuar: {
    mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kalkan: { sekil: 'uzun-kalkan', kemik: 'elSol', renk: '#7b2f24' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, mala: { sekil: 'mala', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, kazma: { sekil: 'kazma', kemik: 'elSag' },
    sepet: { sekil: 'sepet', kemik: 'elSol' }, kova: { sekil: 'kova', kemik: 'elSag' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#a58d66', olcek: 0.9 }, tas: { sekil: 'taskiri', kemik: 'sirt' }, ferman: { sekil: 'ferman', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' },
    msancak: { sekil: 'sancak', kemik: 'elSag', renk: '#2b57a5' }, ysancak: { sekil: 'sancak', kemik: 'elSag', renk: '#2f7d3a' },
  },
  kalabalik: () => {
    const zincir = dizi(10, (i) => { const t = i / 9, x = kar(-9.0, -1.6, t), z = kar(-15.6, -20.4, t); return [x + (i % 2 ? 0.14 : -0.14), z + (i % 2 ? 0.24 : -0.24), i % 2 ? 213 : 33]; });
    const yzincir = dizi(8, (i) => { const t = i / 7; return [kar(-15.1, -15.9, t) + (i % 2 ? 0.2 : -0.2), kar(-14.6, -23.6, t), i % 2 ? -90 : 90]; });
    return [
      // Maviler: iç surda. Elden ele taş zinciri, harç karanlar, duvar üstünde ustalar
      { ad: 'zincir', kim: mavi, yerler: zincir, yap: 'tut', renk: MAVI, tohum: 3 },
      { ad: 'duvarcilar', kim: mavi, yerler: [[1.0, -15.2, -90], [1.3, -17.6, 200], [1.1, -21.4, -80], [2.8, -22.8, 30], [1.2, -26.6, -60], [1.2, -33.0, -90], [3.0, -34.6, 100], [1.1, -39.4, -70], [1.6, -41.8, 170]].map(([x, z, r]) => [x, z, r, ustu(z)]), yap: 'vur', aksesuar: ['cekic', 'mala'], renk: MAVI, tohum: 5 },
      { ad: 'iskeleciler', kim: mavi, yerler: [[-1.1, -16.2, 90, 6.9], [-1.0, -19.4, 80, 6.9], [-1.2, -23.8, 100, 4.9], [-1.0, -28.6, 90, 4.9], [-1.1, -35.6, 90, 4.9], [-1.0, -40.2, 70, 4.9], [-1.1, -21.6, 95, 4.9], [-1.1, -17.4, 90, 4.9]], yap: 'is', aksesuar: ['mala', 'cekic'], oran: 0.8, renk: MAVI, tohum: 7 },
      { ad: 'harccilar', kim: ['2-insaat-iscisi', '2-sutuncu'], yerler: [[-7.6, -6.6, 80], [-6.4, -7.6, 20], [-3.4, -4.6, 240]], yap: 'egil', aksesuar: ['kurek'], renk: MAVI },
      { ad: 'harctasiyan', kim: '2-harc-tasiyan', n: 5, yol: [[-9.4, -24.4], [-8.6, -22, ZP], [-2.0, -22, 4.9], [-1.0, -22.4, 4.9], [-1.0, -29.6, 4.9]], hiz: 0.8, yay: 0.1, dongu: 'gitgel', aralik: 6.5, sira: 1 },
      { ad: 'tuglaci', kim: ['2-kiremitci'], n: 4, yol: [[-6.0, -8.8], [-5.7, -11.4], [-4.9, -13.4]], hiz: 0.8, yay: 0.4, dongu: 'gitgel', sira: 1, aralik: 3.4 },
      { ad: 'cark-adam', kim: '2-denizci-hamal', yerler: [[-10.2, -31.8, 90, ZP + 1.12]], yap: 'yuru' },
      { ad: 'vincci', kim: mavi, yerler: [[-3.2, -30.2, 60], [-3.3, -33.6, 45], [-5.0, -34.6, 60]], yap: 'cek', renk: MAVI },
      // Yeşiller: dış surda
      { ad: 'yzincir', kim: yesil, yerler: yzincir, yap: 'tut', renk: YESIL, tohum: 13 },
      { ad: 'yduvarcilar', kim: yesil, yerler: [[-19.6, 0.4, 90, 5.0], [-18.2, -4.0, -60, 4.25], [-19.0, -8.2, 80, 4.25], [-18.0, -12.0, -100, 4.25], [-18.4, -16.1, 60, 4.25], [-18.6, -22.7, -90, 3.55], [-18.0, -26.8, 40, 3.55], [-19.2, -46.4, 120, 4.6], [-19.0, -52, 80, 4.9]], yap: 'vur', aksesuar: ['cekic', 'mala'], renk: YESIL, tohum: 15 },
      { ad: 'yharc', kim: yesil, yerler: [[-15.6, -24.2, 180], [-15.7, -28.9, 0], [-16.9, -26.6, 90]], yap: 'egil', aksesuar: ['kurek'], renk: YESIL },
      { ad: 'ytasiyan', kim: ['2-hipodrom-surucu', '2-denizci-hamal'], n: 8, yol: [[-15.8, -4.0], [-16.0, -8], [-16.1, -14], [-16.4, -21], [-16.5, -31], [-15.9, -38], [-15.9, -56]], hiz: 0.95, yay: 0.2, dongu: 'gitgel', sira: 1, aralik: 9, aksesuar: ['cuval', 'tas'], renk: YESIL },
      // Yıkıntı: moloz temizleyenler
      { ad: 'moloz', kim: isci, yerler: [[-8.2, -45.2, 200], [-11.9, -45.6, 160], [-13.4, -50, 80], [-10.8, -57.6, 20], [-6.0, -60.8, -20], [-2.6, -61.6, 40], [-1.4, -71.0, 160], [-4.8, -73.8, 60]], yap: 'vur', aksesuar: ['kazma'], tohum: 21 },
      { ad: 'moloz2', kim: isci, yerler: [[-6.8, -44.6, 160], [-13.2, -47.2, 100], [-9.2, -59.2, 0], [-3.8, -63.4, 30], [-5.6, -71.8, 100], [3.4, -63.8, -40]], yap: 'egil', tohum: 23 },
      { ad: 'molozcu', kim: ['2-kiremit-sepeti', '2-insaat-iscisi', '2-harc-tasiyan'], n: 9, yol: [[-7.8, -42.8], [-11.2, -38.6], [-12.3, -34], [-12.4, -14], [-12.3, 4], [-9.6, 22]], hiz: 1, yay: 0.25, dongu: 'gitgel', sira: 1, aralik: 6.5 },
      { ad: 'yontucular', kim: '2-yontucu', yerler: [[-10.6, -12.9, 100], [-10.8, -3.6, 60], [-11.4, -37.6, 40], [-6.8, -36.4, 200]], yap: 'vur' },
      // Yönetenler
      { ad: 'memur', kim: ['2-memur'], yerler: [[-10.9, -7.4, 160]], yap: 'is', aksesuar: ['ferman'] }, { ad: 'katip', kim: ['2-muhasebeci'], yerler: [[-9.8, -7.9, 230]], yap: 'dur' },
      { ad: 'msancaktar', kim: '2-zanaatkar-dukkanci', yerler: [[1.2, -13.9, 200, 7.54]], yap: 'dur', aksesuar: ['msancak'], renk: MAVI }, { ad: 'ysancaktar', kim: '2-hipodrom-surucu', yerler: [[-18.4, -20.2, 60, 4.25]], yap: 'dur', aksesuar: ['ysancak'], renk: YESIL },
      { ad: 'ustabasi', kim: ['2-memur', '2-muhasebeci'], yerler: [[-6.2, -24.6, 60], [-11.0, -41.6, 150]], yap: 'is', aksesuar: ['asa'] },
      { ad: 'sucular', kim: ['2-sucu', '2-kadin-yoksul'], n: 5, yol: [[-7, 14], [-10.2, 9], [-11.8, 0], [-11.9, -24], [-9.8, -36]], hiz: 0.9, yay: 0.3, dongu: 'gitgel', sira: 1, aralik: 11 },
      // Nöbetçiler ve gözcüler
      { ad: 'gozcu', kim: ['2-muhafiz-nobet', '2-asker-muhafiz'], yerler: [[-6.6, 0.6, -90, 16.45], [-6.8, 6.6, -80, 16.45], [-7.0, 32, -95, 16.45], [-7.0, 55, -85, 16.45], [-6.8, 107, -90, 16.45], [-6.6, 104, -60, 16.45], [-7.0, -99, -100, 16.45], [-6.9, -102, -80, 16.45], [-5.2, 160, -90, 16.45], [-24.4, 57, -90, 8.5], [-24.6, 78.8, -90, 8.5], [-24.4, 30.4, -100, 8.5], [-23.6, 134, -90, 8.5]], yap: 'dur', aksesuar: ['mizrak'], oran: 0.8 },
      { ad: 'devriye', kim: ['2-asker-muhafiz', '2-muhafiz-nobet'], n: 6, yol: [[2.6, 64, 10.78], [2.6, 98, 10.78]], sira: 1, aralik: 9, hiz: 0.8, dongu: 'gitgel', aksesuar: ['mizrak'] },
      { ad: 'devriye2', kim: ['2-asker-muhafiz', '2-muhafiz-nobet'], n: 6, yol: [[-19, 50, 6.1], [-19, 116, 6.1]], sira: 1, aralik: 14, hiz: 0.8, dongu: 'gitgel', aksesuar: ['mizrak'] },
      { ad: 'kapinobet', kim: ['2-muhafiz-nobet', '2-asker-muhafiz'], yerler: [[-24.0, 47.2, -90], [-24.0, 40.8, -90], [-39.4, 48.6, -90], [-39.4, 39.4, -90], [-39.3, 60, -90], [-39.4, 74, -80], [-3.4, 47.2, -90], [-3.4, 40.8, -90]], yap: 'dur', aksesuar: ['mizrak'] },
      // Kapı yolu: köylüler, tüccarlar, işçiler
      { ad: 'yolcular', kim: ['2-denizci-hamal', '2-kadin-orta', '2-satici-seyyar', '2-kadin-yoksul', '2-sucu', '2-insaat-iscisi'], n: 56, yol: [[-190, G + 5], [-90, G + 1], [-62.5, G + 1.55, -2.28], [-41, G + 1.55, -2.28], [-21, G + 1.1], [-8, G + 0.9], [4, G], [40, G - 2], [90, G]], sira: 2, yay: 0.8, aralik: 9.5, hiz: 1.05, dongu: 'sar', aksesuar: ['cuval', 'sepet'], oran: 0.45 },
      // Taş arabaları: her arabada iki öküz, önde yularcı; aralarda yüklü katırlar
      { ad: 'okuzler', kim: '0-okuz', n: 10, yol: ARABA_YOLU, sira: 2, yay: 1.06, aralik: 80, bas: 84 + 2.35, hiz: 0.8, dongu: 'sar' },
      { ad: 'yularci', kim: '2-denizci-hamal', n: 5, yol: ARABA_YOLU, sira: 1, aralik: 80, bas: 84 + 4.5, hiz: 0.8, dongu: 'sar', aksesuar: ['asa'] },
      { ad: 'katirlar', kim: ['0-katir'], n: 5, yol: ARABA_YOLU, sira: 1, aralik: 80, bas: 84 + 34, hiz: 0.8, dongu: 'sar' },
      { ad: 'koyunlar', kim: ['0-koyun'], yerler: serp({ alan: [-78, 55, -65.5, 72], n: 26, ara: 1.45, tohum: 6 }).map((p) => [p.x, p.z, 150 + p.u * 110]), yap: 'is', olcek: 0.95 }, { ad: 'coban', kim: '2-denizci-hamal', yerler: [[-67.0, 73.4, 200]], yap: 'dur', aksesuar: ['asa'] },
      { ad: 'mola', kim: ['2-kadin-orta', '2-kadin-yoksul', '2-satici-seyyar'], yerler: [[-65.6, 51.6, 110], [-64.7, 52.6, 190], [-66.6, 53.0, 80], [-64.5, 50.7, 60]], yap: 'is', oran: 0.4, aksesuar: ['sepet'] },
    ];
  },
  hava: [
    { tur: 'duman', ad: 'ufuk', yerler: [[-520, -1080, 30], [-690, -1000, 30], [-1000, -820, 30], [-1250, -300, 30]].map(([x, z, y]) => [x, y, z]), n: 22, boyut: [14, 95], omur: 60, hiz: 5, yogun: 0.5, renk: '#5d5852', ruzgar: [1.6, 0, 0.7] },
    { tur: 'duman', yerler: [[-5.2, 3.3, -76.5]], n: 14, boyut: [0.4, 3.4], omur: 10, hiz: 1.1, yogun: 0.32, renk: '#b9b2a6' },
    { tur: 'duman', ad: 'toz', yerler: [[-9.4, 3.2, -46], [-6.2, 3.2, -59], [-2.4, 3.2, -71], [-5.4, 3.1, -6.6], [-15.4, 3.1, -27]], n: 9, boyut: [0.7, 4.6], omur: 9, hiz: 0.55, yogun: 0.2, renk: '#cdbfa6', ruzgar: [0.5, 0, -0.35] },
    { tur: 'toz', kutu: [-16, 2.9, -80, 2, 9, 0], n: 260 }, { tur: 'kus', yer: [-30, 26, -40], r: 48, n: 12 },
    { tur: 'bayrak', yerler: [[-1.95, ZP + 7.3, -14.6], [-1.95, ZP + 6.7, -43.4]], boyut: [2.0, 1.25], renkler: ['#274f96', '#274f96'], desen: 'duz' }, { tur: 'bayrak', yerler: [[-18.2, 8.8, -30.2], [-18.2, 9.9, -3.4]], boyut: [2.0, 1.25], renkler: ['#2c6e35', '#2c6e35'], desen: 'duz' },
  ],
  bilgi: [
    { baslik: 'Üç kat savunma', metin: 'Saldıran önce yirmi metre genişliğinde bir hendeği, sonra 8,5 metrelik dış suru, en sonunda kuleleri on beş metreyi aşan iç suru geçmek zorundaydı. İç sur 413’te bitmişti. Araştırmacıların çoğu dış surla hendeği 447 onarımına bağlar, daha erken diyenler de vardır.', yer: [-17.2, 7.2, 14], duzey: 'tahmin', kaynak: [K.legacy, K.wiki], menzil: 22 },
    { baslik: 'Elli yedi kule', metin: '447’deki deprem surları yıktı; 6. yüzyıl kronikçisi Marcellinus elli yedi kulenin çöktüğünü yazar. Hangi kulelerin yıkıldığı bilinmez, buradaki kulenin ve gediğin yeri temsilîdir.', yer: [-7.4, 7.6, -44.2], duzey: 'belgeli', kaynak: [K.millingen, K.deprem], menzil: 26 },
    { baslik: 'Maviler ve Yeşiller', metin: 'Hipodrom’un iki yarış tarafı onarımda ayrı ayrı çalıştı; anlatıya göre birlikte on altı bin kişi verdiler. Sahnede Maviler iç surda, Yeşiller dış surda çalışıyor. Bu iş bölümü temsilîdir.', yer: [-2.6, 6.6, -14.6], duzey: 'tahmin', kaynak: [K.millingen, K.livius], menzil: 20 },
    { baslik: 'Taş, tuğla ve horasan', metin: 'Sur iki yüzü kesme taşla örülmüş, arası kireç, kırık tuğla ve molozla doldurulmuş kalın bir duvardır. Birkaç metrede bir beş sıra tuğla bütün duvarı boydan boya keser. Bu kuşaklar taşları birbirine bağlar.', yer: [-5.4, 4.3, -5.8], duzey: 'belgeli', kaynak: [K.millingen, K.legacy], menzil: 14 },
    { baslik: 'Altmış gün', metin: 'Bu kapıdaki iki yazıt onarımı anlatır. Yunancası, vali Konstantinos’un altmış günde “duvara duvar eklediğini” söyler; Latincesi, tanrıça Pallas’ın bile bu kadar sağlam bir kaleyi bu kadar çabuk zor kuracağını yazar. Marcellinus’a göre iş üç aydan kısa sürdü.', yer: [-3.4, 8.4, 40.4], duzey: 'belgeli', kaynak: [K.millingen, K.livius], menzil: 26 },
    { baslik: 'Batıdaki duman', metin: '447’de Attila’nın ordusu Trakya’yı yağmaladı, Büyükçekmece’ye kadar geldi. Kuledekiler batıyı bu yüzden gözlüyor. Hunlar sura saldırmadı; ufuktaki duman o tehdidi anlatmak için eklendi.', yer: [-18.6, 6.6, -24], duzey: 'temsili', kaynak: [K.millingen, K.deprem], menzil: 18 },
  ],
  gez: { baslangiclar:  {'kara-surlari': [-12.5, 14, -12]}, baslangic: [-11.4, 6, 172], alan: [-17.4, -84, 14, 40], adim: 0.25 },
  pisir: { zeminYogun: 0.8 },
  cekim: {
    'kara-surlari': { yol: [{ p: [-128, 40, 190], b: [-20, 2, 40], a: 36 }, { p: [-70.5, 2.6, 86], b: [-26, 1.2, 42], a: 44 }, { p: [-69, 1.6, 76], b: [-24, 2.4, 38], a: 44 }], sure: 36, gelis: 6 },
    'surlar-bugun': { yol: [{ p: [-30, 30, 30], b: [-6, 4, -40], a: 38 }, { p: [-11.2, 6.0, 1.4], b: [-5.6, 5.4, -40], a: 44 }, { p: [-10.6, 5.4, -3], b: [-5, 5.6, -40], a: 44 }, { p: [-11.6, 5.2, -13], b: [-5.4, 6.2, -52], a: 46 }], sure: 44, gelis: 6 },
  },
  ses: { ruzgar: 0.35, kalabalik: 0.5, cekic: 0.8, kus: 0.25, at: 0.1 },
  ozel: 'kara-surlari-447',
  belge: {
    ozet: 'Kronikler ve Rhegion Kapısı’ndaki (Mevlanakapı) yazıtlar, surların 447 depreminden sonra altmış günde onarıldığını söyler. Sahne bu kapının kuzeyinde bir onarım gününü kurar.', duzey: 'tahmin',
    kaynaklar: [K.millingen, K.legacy, K.livius, K.wiki, K.deprem],
    temsili: ['Yıkılan kulenin ve gediğin yeri', 'Dış surun o gün ne kadar yükseldiği', 'Vinç, iskele ve kemer kalıpları: Roma dönemi yapı işlerinden uyarlandı', 'Mavilerin iç surda, Yeşillerin dış surda çalışması; mavi ve yeşil tunikler ile sancaklar', 'Giysiler 4. yüzyıl modellerinden', 'Hendek köprüsünün biçimi', 'Surun ayrıntı ölçüleri 1453’te ayakta olan kesimden alındı', 'Ufuktaki duman, iki sur arasındaki evler ve bahçeler', 'Mevsim ve saat: ilkyaz öğleden sonrası'],
  },
};
