// Son saldırı, 29 Mayıs 1453, gün doğmadan önce. X doğu (şehir), −X batı (Osmanlı siperleri), −Z kuzey. Lykos (Bayrampaşa) deresinin vadisi, Mesoteikhion.
// Kesit surlar-447 ile aynı kotlarda: dış arazi −2,4; peribolos 2,9; şehir 0. Dış sur z −14…8 arasında yok, yerinde kazıklı toprak siper var; son atış siperde z −1,4…3,8 yarığını açtı.
// Olayı (top atışı, gülle, toz, dalga hâlinde hücum) ozel/son-saldiri.ts oynatır.
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const f = rastgele(1453), M = (ad, z = 0, ek = {}) => ({ m: '#son-saldiri/' + ad, x: 0, y: 0, z, r: -90, lod: 'yakin', ...ek }), SP = '3/kusatma-kulesi-ve-siper/';
const ZP = 2.9, ZD = -2.4, ZH = -10.4, TOP = [-83, 23], TOPR = 109; // peribolos, dış arazi, hendek dibi; büyük topun yeri ve yönü
const yar = (z) => yumusak(z, -17.5, -13) * (1 - yumusak(z, 6.5, 10.5)), gedik = (z) => yumusak(z, -2.3, -0.9) * (1 - yumusak(z, 3.3, 4.7)), dolgu = (z) => yumusak(z, -35, -23) * (1 - yumusak(z, 20, 32));
const tumsek = (x, z, s, b = 1) => (fbm(x / 7, z / 7, 3, s) - 0.5) * b, rampa = (x) => ZD + 5.2 * yumusak(x, -35, -20.6), ust = (z) => 3.9 + 0.28 * Math.sin(z * 0.8) + 0.16 * Math.sin(z * 2.1 + 1);
const CUKUR = [[-31, 13, 1.6], [-37, -4, 1.4], [-34.5, 21, 1.8], [-36, -20, 1.7], [-29, -21, 1.3], [-66.5, 11, 1.1], [-38.5, 6.2, 1.1], [-11, 4.6, 1.2], [-9, -9, 1.3]];
const cukur = (x, z) => { let y = 0; for (const [a, b, r] of CUKUR) { const d = Math.hypot(x - a, z - b) / r; if (d < 2.4) y += 0.24 * Math.exp(-(((d - 1.15) / 0.42) ** 2)) - 0.45 * Math.exp(-((d / 0.72) ** 2)); } return y; };
const h = (x, z) => {
  if (x <= -61.7) { // Osmanlı yanı: çiğnenmiş düzlük, geride yükselen sırt
    const d = -61.7 - x, duz = 1 - yumusak(Math.hypot(x - TOP[0], z - TOP[1]), 11, 17);
    return ZD + (yumusak(d, 1, 8) * (tumsek(x, z, 3, 0.7) + 0.2 * tumsek(x * 3, z * 3, 5)) + yumusak(d, 60, 700) * (9 + 30 * fbm(x / 300, z / 300, 4, 8))) * (1 - duz) + cukur(x, z);
  }
  if (x < -41.65) { // hendek: ortası toprak, çalı ve molozla dolu
    const dip = ZH + tumsek(x, z, 11, 0.9) + 0.5 * yumusak(Math.abs(x + 51.7), 6, 10), d = ZD - 0.35 * (1 - yumusak(Math.abs(x + 51.7), 5, 10)) + (tumsek(x * 1.7, z * 1.7, 31, 1.5) + 0.15 * tumsek(x * 4, z * 4, 33)) * (1 - yumusak(Math.abs(x + 51.7), 7.5, 10));
    return kar(dip, d, dolgu(z));
  }
  if (x < -19.65) { const y = ZD + tumsek(x, z, 13, 0.6) * yumusak(x, -41.6, -38) + cukur(x, z); return kar(y, Math.max(y, rampa(x) + tumsek(x * 2, z * 2, 15, 0.5) * yumusak(-x, 20.5, 23)), yar(z)); }
  if (x < 1.4) { const y = ZP + tumsek(x, z, 17, 0.45) + cukur(x, z); return y + yar(z) * (1 - gedik(z)) * (ust(z) + 0.1 - ZP) * yumusak(x, -20.6, -19) * (1 - yumusak(x, -17, -14.4)); }
  return tumsek(x, z, 23, 0.4) * yumusak(x, 5, 14) + yumusak(x, 30, 520) * (3 + 30 * fbm(x / 260, z / 260, 4, 31));
};
/** Siper modelinin toprak yüzü (build.py `g` ile aynı): yarıktan geçenlerin ve siperin üstündekilerin ayağı buna basar */
const g = (x, z) => { const a = yumusak(z, -2.3, -0.9) * (1 - yumusak(z, 3.3, 4.7)), uc = yumusak(z, -14.3, -12.4) * (1 - yumusak(z, 6.4, 8.3)), on = rampa(x) - 0.25, H = ust(z) - 0.12, q = x < -20.35 ? on + (2.95 + 0.22 * Math.sin(z * 1.3) - on) * yumusak(x, -23.2, -20.8) : H + 0.42 * yumusak(x, -19.6, -18.9) - 1.75 * yumusak(x, -17, -14.7), d = Math.max(on, ZP - 0.2) + 0.28 * Math.sin(z * 2.3 + x) + 0.5 * Math.max(0, 1 - Math.abs(x + 20.6) / 2.4); return (q * (1 - a) + Math.min(q, d) * a) * uc + (x < -20 ? rampa(x) - 0.5 : ZP - 0.4) * (1 - uc); };
const yer = (x, z) => (x > -23.4 && x < -14.4 && z > -14 && z < 8 ? Math.max(h(x, z), g(x, z)) : h(x, z));
/** Yolu 1,5 m'de bir örnekler: koşanlar yamaca tam basar */
const yol = (P) => P.flatMap(([x, z], i) => { if (!i) return [[x, z, yer(x, z)]]; const [a, b] = P[i - 1], n = Math.max(1, Math.round(Math.hypot(x - a, z - b) / 1.5)); return dizi(n, (k) => { const t = (k + 1) / n, q = a + (x - a) * t, w = b + (z - b) * t; return [q, w, yer(q, w)]; }); });
const Y = (L) => L.map(([x, z, r]) => [x, z, r, yer(x, z)]);

const YENICERI = ['3-savunucu-rum-okcu', '3-galata-tuccari', '4-kurt-arnavut-tasra'], AZAP = ['4-kurt-arnavut-tasra', '3-denizci-hamal'], SAVUNAN = ['3-savunucu-ceneviz-zirhli', '3-savunucu-rum-piyade', '3-savunucu-ceneviz-arbaletci'];
// Ateşler: [x, z, boy]. Meşaleler: [x, z]
const ATES = [[-25.2, -10.2, 1.5], [-24.4, 6.9, 1.25], [-33.4, -13.6, 1.1], [-30.6, 15.8, 1.5], [-66.2, -9.8, 0.9], [-90, 6, 0.8], [-13, -4.2, 1.0]], MESALE = [[-44.4, 1.2], [-39.2, -6.4], [-60.6, 9.4], [-60.8, -5.6], [-73.6, 12.4], [-88, 13.4], [-86.6, -11.4], [-100, 2]];
const SURATES = [[-19.6, 11.7, 3.4], [-19.0, -26.4, 5.7], [-24.6, 25.4, 6.4]]; // yıkıntının üstünde yanan ahşap
const MERDIVEN = [[-11.2, 0], [-7.4, 1], [-4.0, 0]].map(([z, k]) => ({ x: -23.95, z, k })); // siper merdivenleri
const SIPER_Z = [...dizi(10, (i) => -58 + i * 5), ...dizi(5, (i) => 40 + i * 5), 3.5].filter((z) => !(z > -12 && z < -5));
const K = {
  pears: { ad: 'E. Pears, The Destruction of the Greek Empire, 1903', url: 'https://www.gutenberg.org/ebooks/58119' }, krito: { ad: 'Kritoboulos, Fatih’in tarihi (Riggs çevirisi)', url: 'https://deremilitari.org/?p=2852' }, emecen: { ad: 'F. Emecen, Konstantinopolis’in Son Kuşatması ve Düşüşü', url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopolisin-son-kusatmasi-ve-dususu-55.pdf' },
  barbaro: { ad: 'Nicolò Barbaro, kuşatma günlüğü' }, millingen: { ad: 'A. van Millingen, Byzantine Constantinople: The Walls of the City, 1899', url: 'https://www.gutenberg.org/ebooks/61475' }, hesap: { ad: 'Hesap: Meeus, astronomy-engine ile denetlendi' },
};
export default {
  id: 'son-saldiri', ad: 'Son saldırı', tarih: '29 Mayıs 1453, şafak', odak: [-30, 1], yaricap: 46, yakinMenzil: 75, ortaMenzil: 190,
  gok: { hdr: 'gunbatimi', gunes: { az: 58, yuk: 0.9, guc: 0.9, renk: '#ffb27a' }, siddet: 0.37, pozlama: 1.0, titresim: 0.05, sis: { renk: '#4c4650', gunes: '#c07a58', uzak: 900, tavan: 130 } },
  zemin: { kare: [-112, -66, 22, 62], adim: 0.9, uzak: 1500, buyume: 1.17, h, kat: ['toprak', 'camur', 'ot', 'orman'], olcek: [3.4, 3.2, 3.2, 2.6],
    agirlik: (x, z) => {
      const n = fbm(x / 7, z / 7, 3, 4), n2 = fbm(x / 3, z / 3, 2, 9), iz = Math.max(0, 1 - Math.abs(z - 1) / 26) * (x < -20 && x > -110 ? 1 : 0), mol = yar(z) * yumusak(x, -34, -27) * (1 - yumusak(x, -17, -13));
      if (x > -41.6 && x < -19.6) return [0.7 + n2 * 0.5, 0.5 * iz + yumusak(n, 0.5, 0.7), 1.1 * (1 - iz) * n, mol * 1.5 + 1.2 * yumusak(n2, 0.56, 0.7) + 1.6 * yumusak(x, -27, -23)];
      if (x > -19.6 && x < 2) return [0.8 + n2 * 0.4, 0.2, 1.2 * n * (1 - yar(z)), 0.4 + mol];
      if (x >= -61.7 && x <= -41.6) return [0.7 + n2, 0.5 * n, 0.9 * (1 - dolgu(z)), dolgu(z) * yumusak(n2, 0.45, 0.65) * 1.5];
      return [0.45 + iz * 0.6 + 0.3 * n2, iz * yumusak(n, 0.42, 0.62) * 1.3, (1.5 - iz * 1.3) * (0.4 + n) + yumusak(-x, 110, 160) * 1.5, 0.15 * n2];
    } },
  yapilar: () => [
    M('siper'), M('dis-sur'), M('ic-sur'), M('hendek'),
    ...[[-90, 'a', 'yakin'], [90, 'b', 'yakin'], [-146, 'b', 'orta'], [146, 'a', 'orta'], [-202, 'a', 'orta'], [202, 'b', 'orta'], [-258, 'b', 'uzak'], [258, 'a', 'uzak'], [-314, 'a', 'uzak'], [314, 'b', 'uzak'], [-370, 'b', 'uzak'], [370, 'a', 'uzak'], [-426, 'a', 'uzak'], [426, 'b', 'uzak'], [-482, 'b', 'uzak'], [482, 'a', 'uzak']].map(([z, k, lod]) => M('kesit-' + k, z, { lod })),
    // Osmanlı hattı: siperler, büyük top, ikinci top, kuleler, mancınık
    ...SIPER_Z.map((z) => ({ m: SP + 'siper-hatti', x: -75, z, r: 90, dy: -0.12, lod: 'yakin', modul: true })),
    { m: '3/top-orban/batarya', x: TOP[0], z: TOP[1], y: ZD - 0.03, r: TOPR, lod: 'yakin' }, { m: '3/top-orban/buyuk', x: -82, z: -20, r: 76, lod: 'yakin' }, { m: '3/top-orban/gulle-yigini', x: -86.5, z: -16.2, r: 40, lod: 'yakin' }, { m: '3/top-orban/barut-yeri', x: -95.5, z: 27.5, r: 100, lod: 'yakin' },
    { m: SP + 'kule', x: -66.4, z: -49, r: 90, lod: 'yakin' }, { m: SP + 'kule-yanik', x: -67.5, z: 47, r: 84, lod: 'yakin' }, { m: '0/mancinik', x: -101, z: -29, r: 84, lod: 'yakin' },
    ...[[-64.6, -14.6, 86], [-65, 7.6, 97], [-64.4, 13.4, 104]].map(([x, z, r]) => ({ m: SP + 'mantelet', x, z, r, lod: 'yakin' })), ...[[-36.6, -10.4, 88], [-35.8, 15.4, 120], [-38.8, 21.4, 104], [-38.4, -18, 70]].map(([x, z, r]) => ({ m: SP + 'mantelet-tekerlekli', x, z, r, lod: 'yakin' })),
    ...MERDIVEN.map(({ x, z, k }) => ({ m: SP + 'merdiven-kisa', x, z, y: rampa(x) - 0.25, r: 90 + (k ? 5 : -4), egX: 37.5, lod: 'yakin', gecilir: true, modul: false })), { m: SP + 'merdiven-uzun', x: -26.1, z: 17.4, y: ZD - 0.1, r: 90, egX: 24, lod: 'yakin', gecilir: true, modul: false }, { m: SP + 'merdiven-uzun', x: -26.0, z: -24.4, y: ZD - 0.1, r: 92, egX: 24, lod: 'yakin', gecilir: true, modul: false },
    ...[[-30, -12.4, 20], [-33.2, 9.8, 100], [-37.8, 12.2, 40], [-55.4, -14.6, 10], [-58, 15.2, 60], [-46.4, 17.2, 130]].map(([x, z, r]) => ({ m: SP + 'cali-yigini', x, z, r, dy: -0.15, s: 0.8, lod: 'yakin' })), ...[[-28.4, 9.6, 10], [-31.8, -17.6, 130], [-26.6, -12.8, 60], [-29.6, 6.2, 200]].map(([x, z, r]) => ({ m: '0/moloz-dokuntu', x, z, r, dy: -0.05, lod: 'yakin' })),
    // Ordugâh: siperlerin gerisinde çadırlar
    ...serp({ alan: [-330, -190, -128, 200], n: 74, ara: 15, tohum: 5, uygun: (x, z) => (Math.abs(z - 2) < 9 ? 0 : 0.8) }).map((p, i) => ({ m: i % 9 === 4 ? '3/osmanli-cadiri/sipahi' : i % 3 === 2 ? '3/osmanli-cadiri/asker-kece' : '3/osmanli-cadiri/asker', x: p.x, z: p.z, r: 90 + f.ara(-25, 25), dy: -0.08, lod: 'uzak', modul: true })),
    // Sur içi: Lykos vadisinde bostanlar ve seyrek evler
    ...serp({ alan: [40, -220, 330, 230], n: 46, ara: 20, tohum: 8, uygun: () => 0.6 }).map((p, i) => ({ m: ['3/ev7-dar-gurfeli', '3/ev7-kerpic', '3/ev7-devsirme'][i % 3], x: p.x, z: p.z, r: Math.round(p.u * 3) * 90 + 8, dy: -0.5, lod: 'uzak', modul: true })),
  ],
  esya: () => [
    ...MESALE.map(([x, z]) => ({ m: '#karadan-gemiler/mesale', x, z, r: f() * 360 })), { m: '#karadan-gemiler/kos', x: -92.6, z: -7.4, r: 90 }, { m: '#karadan-gemiler/kos', x: -93.4, z: -10.2, r: 84 }, ...[[-90.6, 3.2], [-90.8, 9.2]].map(([x, z]) => ({ m: '#karadan-gemiler/tug', x, z })),
    ...[[-90.2, 1.4], [-90.4, 11], [-72.6, -14], [-72.4, 15.6], [-64, 8.6], [-94, -13.6], [-26.6, 4.9]].map(([x, z]) => ({ m: '#karadan-gemiler/sancak', x, z })), { m: '#karadan-gemiler/sancak', x: -17.9, z: -8.6, y: 3.4, s: 0.9 }, { m: '#karadan-gemiler/sancak', x: -17.7, z: 5.9, y: 3.3, s: 0.9 },
    ...dizi(26, () => ({ m: SP + 'cali-demeti', x: f.ara(-60, -43), z: f.ara(-22, 19), r: f() * 360, dy: 0.02, egZ: f.ara(-8, 8) })), ...dizi(14, () => ({ m: '#son-saldiri/tas', x: f.ara(-40, -24), z: f.ara(-22, 20), r: f() * 360, s: f.ara(0.6, 1.5), dy: 0.05 })), ...dizi(22, () => ({ m: '#son-saldiri/tas', x: f.ara(-29, -22.6), z: f.ara(-13, 9), r: f() * 360, s: f.ara(0.5, 1.2), dy: 0.05 })), ...dizi(22, () => ({ m: '#son-saldiri/tahta', x: f.ara(-31, -21), z: f.ara(-4, 7), r: f() * 360, dy: 0.12 })),
    ...dizi(6, (i) => ({ m: SP + 'sepet', x: -70.6 + (i % 2) * 0.3, z: 6.6 + i * 0.98, r: i * 40 })), ...dizi(5, (i) => ({ m: SP + 'sepet', x: -70.4, z: -21.5 + i * 1.0, r: i * 40 })),
    ...[[-97, 6.4], [-97.8, 7.3], [-96.6, 7.6], [-94.6, 31]].map(([x, z], i) => ({ m: i % 2 ? '!3-fici' : '!3-sandik', x, z, r: i * 50 })), ...[[-68.8, -2.6, 6], [-69.6, -1.9, 9]].map(([x, z, r]) => ({ m: SP + 'merdiven-kisa', x, z, r, egX: 89, dy: 0.14 })), { m: SP + 'merdiven-kisa', x: -47.6, z: -9.4, r: 70, egX: 86, dy: 0.3 }, ...ATES.slice(0, 5).map(([x, z]) => ({ m: SP + 'cali-demeti', x, z, r: f() * 360, dy: 0.05 })), ...ATES.slice(0, 5).map(([x, z]) => ({ m: SP + 'cali-demeti', x: x + 0.2, z: z + 0.2, r: f() * 360, dy: 0.25 })),
  ],
  agac: () => [
    ...serp({ alan: [-1100, -900, -340, 900], n: 260, ara: 22, tohum: 3, uygun: (x, z) => yumusak(fbm(x / 90, z / 90, 3, 7), 0.46, 0.62) }).map((p) => ({ m: f.sec(['0/mese', '0/zeytin', '0/fistik-cami-olgun']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.5, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [24, -260, 380, 260], n: 90, ara: 11, tohum: 5, uygun: (x, z) => yumusak(fbm(x / 60, z / 60, 3, 9), 0.42, 0.6) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/zeytin', '0/fistik-cami-olgun', '0/zeytin']), x: p.x, z: p.z, r: p.a, s: 0.75 + p.u * 0.4, dy: -0.3, lod: 'uzak' })),
    ...serp({ alan: [-60, -100, -43, 100], n: 40, ara: 3, tohum: 18, uygun: (x, z) => (dolgu(z) > 0.1 ? 0 : 0.6) }).map((p) => ({ m: f.sec(['0/ot-obek', '0/alcak-cali']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.6 })),
  ],
  cim: () => serp({ alan: [-104, -44, -28, 46], n: 3600, ara: 0.42, tohum: 21, uygun: (x, z) => (x > -61 && x < -42 ? 0 : yumusak(fbm(x / 6, z / 6, 3, 14), 0.42, 0.62) * yumusak(Math.abs(z - 1), 13, 27) * (Math.hypot(x - TOP[0], z - TOP[1]) < 11 ? 0 : 1)) }).map((p) => ({ x: p.x, z: p.z, s: 0.5 + p.u * 0.7, t: Math.floor(p.v * 4) })),
  hareketli: [{ m: '3/top-orban/gulle', ad: 'gulle', x: -78, y: -8, z: 21, gizle: true }],
  aksesuar: {
    borek: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.02, 0] }, borekKalkan: { m: '#son-saldiri/bork-kalkan', kemik: 'bas', yer: [0, -0.02, 0] }, sarik: { m: '#karadan-gemiler/sarik', kemik: 'bas', yer: [0, -0.01, 0] }, sarikKalkan: { m: '#son-saldiri/sarik-kalkan', kemik: 'bas', yer: [0, -0.01, 0] },
    pala: { sekil: 'pala', kemik: 'elSag', olcek: 1.15 }, kilic: { sekil: 'kilic', kemik: 'elSag', olcek: 1.15 }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, yay: { sekil: 'yay', kemik: 'elSol', don: [0, 0, -90] }, yay2: { sekil: 'yay', kemik: 'elSol', don: [0, 90, -90] },
    tas: { sekil: 'taskiri', kemik: 'elSag' }, sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#9a241d' }, davul: { m: '#karadan-gemiler/davul', kemik: 'govde', yer: [0, 0.02, 0.3] }, cuval: { sekil: 'cuval', kemik: 'sirt' },
  },
  kalabalik: () => {
    const HUC = yol([[-104, -1], [-88, -1.6], [-75, -2.2], [-62, -0.8], [-50, 0.8], [-41, 1.2], [-34, 0.6], [-27, 0], [-22.4, -0.2], [-18, 0.1], [-14.6, 2.2], [-12.6, 9], [-12.2, 22], [-12, 58]]), HUC2 = yol([[-104, -5], [-78, -7.4], [-62, -7], [-50, -6.4], [-40, -6.8], [-33, -7], [-28.4, -6.8]]), HUC3 = yol([[-106, 14], [-90, 11.4], [-76, 8.6], [-62, 9.6], [-50, 11.8], [-40.5, 14], [-33, 16.6], [-29.4, 17.2]]);
    const sira = (z0, z1, ad, x = -18.35) => dizi(ad, (i) => { const z = z0 + ((z1 - z0) * (i + f.ara(-0.22, 0.22))) / Math.max(1, ad - 1); return [x + f.ara(-0.22, 0.25), z, -90 + f.ara(-16, 16)]; });
    const etek = MERDIVEN.flatMap(({ x, z }) => [[x - 0.7, z - 0.62, 96], [x - 0.6, z + 0.66, 82], [x - 1.7, z + 0.1, 90], [x - 2.1, z - 1.0, 78], [x - 2.4, z + 1.1, 98]]);
    return [
      // Yeniçeriler: üç küme hâlinde yarığa koşar, içeri girip iki sur arasında güneye döner
      ...dizi(4, (i) => ({ ad: 'yeniceri' + i, kim: YENICERI, n: 36, yol: HUC, sira: 3, yay: 1.35, aralik: 1.75, bas: 3 + i * 35, hiz: 2.7, yap: 'kos', dongu: 'sar', aksesuar: ['borekKalkan', 'borek', 'borekKalkan', 'pala', 'borekKalkan'], renk: ['#c4d0ec', '#e6e4d8', '#ecc9b0', '#b4c8b0'][i], tohum: 3 + i })),
      { ad: 'sancakli', kim: '3-savunucu-rum-okcu', n: 4, yol: HUC, sira: 1, yay: 0.2, aralik: 35, bas: 6.5, hiz: 2.7, yap: 'kos', dongu: 'sar', aksesuar: ['sancak', 'sancakY'], tohum: 8 },
      // Azaplar ve Anadolu askeri: merdivenlere yüklenir, geri atılır
      { ad: 'azap', kim: AZAP, n: 30, yol: HUC2, sira: 3, yay: 2.0, aralik: 2.0, dongu: 'gitgel', hiz: 2.4, yap: 'kos', aksesuar: ['sarikKalkan', 'mizrak', 'pala', 'sarikKalkan'], renk: '#e4dcc4', tohum: 11 }, { ad: 'anadolu', kim: AZAP, n: 26, yol: HUC3, sira: 3, yay: 1.8, aralik: 2.1, dongu: 'gitgel', hiz: 2.3, yap: 'kos', aksesuar: ['sarikKalkan', 'pala', 'mizrak'], renk: '#cfe0c0', tohum: 12 },
      { ad: 'tirmanan', kim: '3-savunucu-rum-okcu', yerler: MERDIVEN.flatMap(({ x, z }) => [[x + 0.55, z, 90, rampa(x) + 0.55], [x + 1.85, z + 0.02, 90, rampa(x) + 2.2]]), yap: 'kurek', aksesuar: ['borekKalkan'], tohum: 14 },
      { ad: 'tirmananUzun', kim: AZAP, yerler: [[-25.2, 17.4, 90, ZD + 1.6], [-23.9, 17.4, 90, ZD + 4.6], [-25.1, -24.4, 92, ZD + 1.7], [-23.6, -24.45, 92, ZD + 5.1]], yap: 'kurek', aksesuar: ['sarikKalkan'], tohum: 15 },
      { ad: 'etek', kim: AZAP, yerler: Y(etek), yap: 'alkis', klipler: ['tut', 'egil'], aksesuar: ['sarikKalkan', 'pala', 'mizrak'], tohum: 16 },
      { ad: 'etekUzun', kim: AZAP, yerler: Y([[-26.9, 16.7, 95], [-26.8, 18.2, 85], [-28, 17.6, 90], [-26.8, -25.1, 95], [-27.4, -23.7, 85]]), yap: 'tut', aksesuar: ['sarikKalkan'], tohum: 17 },
      // Yarıkta göğüs göğüse
      { ad: 'dovusO', kim: YENICERI, yerler: Y([[-21.5, 1.75, 82], [-21.2, 2.95, 95], [-23.0, 2.3, 88], [-17.5, 2.9, 60], [-16.2, -0.9, 100], [-22.4, 3.9, 70], [-15.2, 5.6, 70], [-13.6, -3.0, 60], [-10.6, 4.2, 95]]), yap: 'dovus', aksesuar: ['pala', 'borekKalkan', 'borekKalkan'], renk: '#dcdcd6', tohum: 20 },
      { ad: 'dovusB', kim: SAVUNAN, yerler: Y([[-20.1, 1.95, -94], [-19.9, 3.15, -84], [-18.8, 1.6, -100], [-16.4, 3.6, -120], [-15.0, -0.7, -80], [-19.4, 4.2, -75], [-14.0, 6.0, -110], [-12.4, -2.4, -120], [-9.3, 4.1, -85], [-17.2, 1.5, -88]]), yap: 'dovus', aksesuar: ['kilic', 'mizrak', 'kilic'], tohum: 21 },
      // Siperin üstündekiler
      { ad: 'mizrakli', kim: SAVUNAN, yerler: Y(sira(-12.6, -3.0, 8)), yap: 'dovus', aksesuar: ['mizrak', 'kilic', 'mizrak'], tohum: 23 }, { ad: 'arbaletli', kim: '3-savunucu-ceneviz-arbaletci', yerler: Y([...sira(-11.9, -3.6, 6, -17.9), [-18.2, 5.0, -95], [-18.0, 6.9, -80]]), yap: 'nisan', aksesuar: ['yay'], tohum: 24 },
      { ad: 'tasatan', kim: ['3-savunucu-rum-piyade', '3-tas-tasiyan'], yerler: Y([[-18.5, -10.7, -90], [-18.4, -6.3, -96], [-18.5, -2.6, -80], [-18.4, 5.9, -92]]), yap: 'vur', aksesuar: ['tas'], tohum: 25 },
      { ad: 'surust', kim: '3-savunucu-ceneviz-arbaletci', yerler: [[-20.8, -37.6, -90, 6.1], [-20.8, -40.8, -80, 6.1], [-20.9, -45, -95, 6.1], [-20.8, -52, -88, 6.1], [-20.8, 31.6, -100, 6.1], [-20.9, 35.4, -90, 6.1], [-20.8, 43.8, -90, 6.1]], yap: 'nisan', aksesuar: ['yay'], tohum: 26 }, { ad: 'kopuk', kim: SAVUNAN, yerler: [[-19.8, 17.2, -95, 6.0], [-20.0, 19.4, -90, 6.3], [-19.6, -25.2, -90, 6.1], [-19.9, -27.3, -80, 6.2]], yap: 'vur', aksesuar: ['mizrak'], tohum: 27 },
      { ad: 'icsur', kim: ['3-savunucu-ceneviz-arbaletci', '3-savunucu-rum-piyade'], yerler: [...dizi(9, (i) => [1.6, -12.4 + i * 2.6, -90 + f.ara(-10, 10), 10.78]), ...[[-6.9, 26.6], [-6.8, 29.4]].map(([x, z]) => [x, z, -90, 16.45])], yap: 'nisan', aksesuar: ['yay'], oran: 0.8, tohum: 28 },
      { ad: 'tasima', kim: ['3-tas-tasiyan', '3-halk-kadin'], n: 9, yol: [[-5, -30], [-6, -14], [-9.6, -9.4], [-11.6, -8]].map(([x, z]) => [x, z, h(x, z)]), dongu: 'gitgel', yay: 0.5, hiz: 1.3, tohum: 29 },
      // Yaralı komutan iki askerin arasında iç sura götürülür
      { ad: 'giustiniani', kim: ['3-savunucu-ceneviz-zirhli', '3-savunucu-ceneviz-arbaletci'], yerler: Y([[-7.0, 9.0, 60], [-7.6, 9.7, 62], [-6.5, 8.4, 58]]), yap: 'dur', tohum: 30 },
      // Ön plan: hendeğin iç kıyısında sancaktar, çavuş, okçular
      { ad: 'cavus', kim: '3-soylu-erkek', yerler: Y([[-28.6, 7.0, 74]]), yap: 'alkis', aksesuar: ['sarik'], tohum: 40 }, { ad: 'sancaktar', kim: '3-savunucu-rum-okcu', yerler: Y([[-40.2, -5.2, 88]]), yap: 'dur', aksesuar: ['sancak'], tohum: 41 },
      { ad: 'okcu', kim: YENICERI, yerler: Y([[-37.3, -12.4, 84], [-37.5, -8.5, 88], [-37.2, 13.6, 62], [-35.4, 17.6, 66], [-31.8, 10.6, 60], [-31.0, 12.4, 58], [-40.0, 21.0, 70], [-39.6, 22.6, 74], [-32.2, -11.6, 70], [-31.4, -14.8, 74], [-39.6, -17.4, 60], [-38.4, -12.6, 78]]), yap: 'nisan', aksesuar: ['yay', 'yay2'], tohum: 42 },
      { ad: 'dusen', kim: AZAP, yerler: Y([[-28.4, -9.0, 200], [-46.4, -8.4, 300]]), yap: 'dus', tohum: 43 },
      // Osmanlı siperleri
      { ad: 'siperdeki', kim: ['3-savunucu-rum-okcu', '4-kurt-arnavut-tasra'], yerler: Y(SIPER_Z.filter((z) => z > -45 && z < 50).flatMap((z) => [[-77.9, z - 1.2, 90 + f.ara(-8, 8)], [-78.1 - f(), z + 1.1, 90 + f.ara(-10, 10)]])), yap: 'nisan', aksesuar: ['yay'], tohum: 44 },
      { ad: 'topcu', kim: AZAP, yerler: Y([[-87.6, 20.6, 100], [-85.2, 28.2, 150], [-89.2, 26.6, 120], [-81.2, 27.4, 170], [-90.6, 23.6, 105], [-79.6, 16.4, 60]]), yap: 'dur', klipler: ['alkis', 'egil', 'is'], tohum: 45 }, { ad: 'topcu2', kim: AZAP, yerler: Y([[-86.2, -21.6, 80], [-84.6, -17.4, 100], [-85.8, -23.4, 70], [-80.4, -17.2, 180]]), yap: 'is', tohum: 46 },
      { ad: 'mancinikci', kim: AZAP, yerler: Y([[-104.6, -26.2, 100], [-105.4, -30.6, 80], [-97.6, -25.4, 200]]), yap: 'cek', tohum: 47 },
      // Mehter ve komuta yeri
      { ad: 'koscu', kim: '3-galata-tuccari', yerler: Y([[-93.5, -6.9, 90], [-93.5, -7.9, 90], [-94.3, -9.7, 84], [-94.3, -10.7, 84]]), yap: 'vur', tohum: 48 }, { ad: 'davulcu', kim: '3-galata-tuccari', yerler: Y([[-91.4, -12.6, 84], [-92.6, -13.4, 86], [-91.0, -14.4, 80], [-92.6, -15.4, 84]]), yap: 'vur', aksesuar: ['davul'], tohum: 49 },
      { ad: 'komuta', kim: '3-soylu-erkek', yerler: Y([[-89.6, 5.0, 88], [-90.8, 7.2, 92]]), yap: 'dur', klipler: ['alkis'], aksesuar: ['sarik'], renk: '#e7c98f', tohum: 50 }, { ad: 'solak', kim: '3-savunucu-rum-okcu', yerler: Y([[-88.4, 3.4, 92], [-88.6, 8.6, 86], [-92.0, 4.4, 90], [-92.2, 8.2, 95]]), yap: 'dur', aksesuar: ['borek'], renk: '#b9c6e0', tohum: 51 },
      { ad: 'tasiyan', kim: AZAP, n: 12, yol: yol([[-108, -18], [-92, -17], [-80, -9.6], [-66, -11], [-52, -13]]), dongu: 'gitgel', yay: 0.6, hiz: 1.7, yap: 'yuru', aksesuar: ['cuval'], oran: 0.9, tohum: 52 },
      { ad: 'yedek', kim: AZAP, yerler: Y(dizi(5, (i) => dizi(8, (j) => [-108 - i * 1.4 + f.ara(-0.2, 0.2), -2.6 + j * 1.3 + (i % 2) * 0.5 + f.ara(-0.2, 0.2), 90 + f.ara(-8, 8)])).flat()), yap: 'dur', aksesuar: ['sarikKalkan', 'mizrak', 'mizrak'], tohum: 53 },
    ];
  },
  isikler: [
    ...MESALE.map(([x, z]) => ({ yer: [x, h(x, z) + 3.15, z], guc: 620, renk: '#ff9c52', r: 0.16 })), ...ATES.map(([x, z, b]) => ({ yer: [x, yer(x, z) + 0.6 + 0.4 * b, z], guc: 760 * b, renk: '#ff934a', r: 0.3 })), ...SURATES.map(([x, z, y]) => ({ yer: [x - 0.6, y + 1.2, z], guc: 1200, renk: '#ff934a', r: 0.4 })),
  ],
  hava: [
    { tur: 'ates', yerler: MESALE.map(([x, z]) => [x, h(x, z) + 2.86, z]), boy: 0.62, parlak: 3.4 }, { tur: 'halka', yerler: MESALE.map(([x, z]) => [x, h(x, z) + 3.1, z]), boy: 1.2, renk: '#ff9040', parlak: 0.14 },
    { tur: 'ates', yerler: ATES.map(([x, z]) => [x, yer(x, z) + 0.05, z]), boy: 1.35, parlak: 3.4 }, { tur: 'duman', yerler: ATES.map(([x, z]) => [x, yer(x, z) + 1, z]), n: 16, boyut: [0.4, 3.2], omur: 9, hiz: 1.5, yogun: 0.34, koz: 0.7, renk: '#3a3432', ruzgar: [0.5, 0, -0.5] },
    { tur: 'ates', yerler: SURATES.map(([x, z, y]) => [x, y, z]), boy: 2.2, parlak: 3.6 }, { tur: 'duman', yerler: SURATES.map(([x, z, y]) => [x, y + 1.4, z]), n: 26, boyut: [0.9, 7.5], omur: 15, hiz: 2.4, yogun: 0.5, koz: 0.8, renk: '#2c2726', ruzgar: [0.7, 0, -0.9] },
    { tur: 'duman', ad: 'uzak', yerler: [[-24, 4, -78], [-22, 6, -130], [4, 9, -96], [-24, 5, 96], [90, 6, -60]], n: 24, boyut: [3, 20], omur: 26, hiz: 2.6, yogun: 0.5, koz: 0.25, renk: '#3b3536', ruzgar: [0.8, 0, -0.8] },
    { tur: 'duman', ad: 'toz', yerler: [[-31, -1.6, -8], [-30, -1.4, 3], [-41, -2, 4], [-32, -1.8, 17], [-13, 3.2, 5]], n: 9, boyut: [0.8, 4.6], omur: 9, hiz: 0.5, yogun: 0.2, renk: '#8d7a63', ruzgar: [0.5, 0, -0.4] }, { tur: 'duman', ad: 'barut', yerler: [[-72, -1.6, 19.6], [-76, -1.4, -19], [-68, -1.8, 2]], n: 10, boyut: [1.6, 8], omur: 16, hiz: 0.35, yogun: 0.13, renk: '#a39d98', ruzgar: [0.5, 0, -0.5] },
    { tur: 'toz', kutu: [-46, -2, -16, -14, 6, 18], n: 420, boy: 0.014 },
    { tur: 'ok', nereden: [-79, -0.5, -40, -36, 0.4, 36], nereye: [-19.5, 4.4, -13, -12, 8, 24], n: 40, kavis: 4.2, omur: 1.7, ara: 4.2, renk: '#5e4a36' }, { tur: 'ok', nereden: [-19.8, 5.2, -13, -18.6, 6.2, 8], nereye: [-48, -2.2, -16, -30, -1.2, 18], n: 24, kavis: 1.4, omur: 1.1, ara: 4.4, renk: '#5e4a36' }, { tur: 'ok', nereden: [0, 12, -14, 1, 12.6, 20], nereye: [-52, -2.4, -16, -34, -1.6, 18], n: 9, kavis: 2.2, omur: 1.8, ara: 5.5, renk: '#ff9a3c', parlak: 6, boy: 0.5 },
    { tur: 'ok', kure: true, boy: 0.1, nereden: [-19.6, 5.0, -12, -19.2, 5.8, 7], nereye: [-29, -1, -13, -24, 0.4, 8], n: 9, kavis: 0.9, omur: 0.95, ara: 3.6, renk: '#a89c86' },
    { tur: 'bayrak', yerler: [[-90.2, 1.4], [-72.6, -14], [-64, 8.6], [-26.6, 4.9]].map(([x, z]) => [x, h(x, z) + 4.35, z]), boyut: [2, 1.3], renkler: ['#9c2420'], aci: 130 }, { tur: 'bayrak', yerler: [[-90.4, 11], [-72.4, 15.6], [-94, -13.6]].map(([x, z]) => [x, h(x, z) + 4.35, z]), boyut: [2, 1.3], renkler: ['#2f6a40'], aci: 130 },
    { tur: 'bayrak', yerler: [[-17.9, 7.3, -8.6]], boyut: [1.9, 1.3], renkler: ['#8e1f1c', '#e2b84a'], desen: 'kartal', aci: 130 }, { tur: 'bayrak', yerler: [[-17.7, 7.2, 5.9]], boyut: [1.8, 1.25], renkler: ['#e6e0d2', '#a3241f'], desen: 'hac', aci: 130 },
  ],
  bilgi: [
    { baslik: 'Surun yerine kazıklı siper', metin: 'Toplar gündüz dış suru yıkıyor, savunucular gece gediği kapatıyordu: kazıklar, kalaslar, çalı demetleri, deriler, üstte toprak dolu fıçılar. Kaynaklar bu sipere stavroma der. Son gece asıl çarpışma surda değil, bu toprak siperde oldu.', yer: [-23.2, 4.2, -5.6], duzey: 'belgeli', kaynak: [K.pears, K.barbaro], menzil: 60 },
    { baslik: 'Orban’ın topu', metin: 'Dökümcü Orban’ın büyük topu, Kritoboulos’un verdiği kalıp ölçüsüne göre yaklaşık sekiz metre uzunluğundaydı. Khalkokondyles gündüz yedi, gece bir atış yaptığını yazar. Surdan uzaklığı ve buradaki yeri tahmindir.', yer: [-83, 1.2, 19.4], duzey: 'tahmin', kaynak: [K.krito, K.pears], menzil: 26 },
    { baslik: 'Dolan hendek', metin: 'Yirmi metre genişliğindeki hendek kuşatma boyunca toprak, çalı ve sur molozuyla dolduruldu. Lykos vadisindeki bu kesim, saldıranların yan yana koşabileceği bir geçide döndü.', yer: [-59.6, -0.6, 5.6], duzey: 'belgeli', kaynak: [K.pears, K.krito], menzil: 24 },
    { baslik: 'Üç dalga', metin: 'Önce başıbozuklar ve azaplar, sonra Anadolu askeri, en son yeniçeriler saldırdı. Kritoboulos, II. Mehmed’in yeniçerilere hendeğe kadar eşlik ettiğini yazar. Sahne son dalgayı gösterir; giysilerin rengi temsilîdir.', yer: [-66.4, 0.4, 1.8], duzey: 'belgeli', kaynak: [K.krito, K.barbaro], menzil: 20 },
    { baslik: 'Davul ve boru', metin: 'Kritoboulos saldırının borular, düdükler ve zillerle başladığını yazar. Osmanlı ordusunda büyük davullar, kösler, saldırı süresince susmazdı. Çalanların giysisi ve dizilişi temsilîdir.', yer: [-92, 1.0, -8.6], duzey: 'tahmin', kaynak: [K.krito, K.emecen], menzil: 18 },
    { baslik: 'Giustiniani', metin: 'Kara surlarını yöneten Cenevizli Giovanni Giustiniani gün doğmadan önce ağır yaralandı ve geri çekildi. Kaynaklar yaranın yerinde anlaşmaz; adamlarının onu götürdüğü görülünce siperdeki savunma çözüldü.', yer: [-19.6, 5.8, 5.2], duzey: 'belgeli', kaynak: [K.pears, K.barbaro], menzil: 60 },
  ],
  gez: { baslangic: [-68.4, 4.4, 96], alan: [-103, -34, -33.5, 36], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: {
    'son-saldiri': {
      yol: [{ p: [-104, 9, 34], b: [-40, 0, 6], a: 40 }, { p: [-38.4, 1.0, 9.6], b: [-21, 2.7, -2.6], a: 44 }, { p: [-37.4, 0.7, 8.7], b: [-20.8, 2.9, -2.4], a: 44 }, { p: [-35.2, 0.6, 7.7], b: [-20.4, 3.1, -1.8], a: 45 }],
      dar: [{ p: [-104, 9, 34], b: [-40, 0, 6], a: 46 }, { p: [-38.6, 1.0, 8.6], b: [-20.6, 3.6, 0.6], a: 54 }, { p: [-36, 0.7, 7.6], b: [-20.4, 3.7, 0.8], a: 54 }], sure: 36, gelis: 6 },
  },
  ses: { kalabalik: 0.55, tezahurat: 0.4, davul: 0.55, kilic: 0.5, ates: 0.4, ruzgar: 0.25 },
  ozel: 'son-saldiri',
  belge: {
    ozet: 'Osmanlı ordusu 29 Mayıs 1453’te gece yarısından sonra üç dalga hâlinde saldırdı. Sahne, gün doğmadan önce Lykos vadisinde topla yıkılmış dış surun yerindeki siperde son dalgayı kurar.', duzey: 'tahmin', kaynaklar: [K.pears, K.krito, K.barbaro, K.emecen, K.millingen, K.hesap],
    temsili: ['Gediğin, siperdeki yarığın ve hasarlı kulelerin tam yeri', 'Büyük topun hendeğe uzaklığı', 'Asker giysilerinin ve sancakların rengi: 1453’ten renkli bir kaynak yok', 'Ayakta duran kuşatma kulesi ve mancınığın yeri', 'Son atışın saldırıyla aynı anda oluşu', 'Göğün rengi: Güneş hesaba göre 04.27’de doğdu, ışık o andan hemen öncesine göre seçildi', 'Savunucuların bir kısmının giysisi'],
  },
};
