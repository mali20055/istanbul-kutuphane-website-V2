// Galata Köprüsü, 1880'ler (üçüncü köprü, 1875–1912). Z ekseni köprü boyu: −Z Karaköy (z −240), +Z Eminönü (z +240). +X Boğaz tarafı, −X iç Haliç.
// Sahnenin −Z ekseni pusulada 29°ye bakar; yapıların yeri gerçek enlem ve boylamdan hesaplanır. Köprü ortası 41,02001 K, 28,97318 D.
import { rastgele, fbm, yumusak, dizi, serp, kar, arazi, derece } from '../ortak.mjs';
const f = rastgele(1887), L = 480, BO = 0.18;
const kot = (z) => 3.1 + (Math.abs(z) < 240 ? 2.5 * Math.cos((Math.PI * z) / L) ** 1.5 : 0); // tabliye kotu
const C = Math.cos(derece(29)), S = Math.sin(derece(29));
const yer = (en, boy) => { const k = (en - 41.02001) * 111080, d = (boy - 28.97318) * 84060; return [d * C - k * S, -k * C - d * S]; };
const ham = arazi(41.02001, 28.97318, 29);
const ara = (N) => (x) => { if (x <= N[0][0]) return N[0][1]; for (let i = 1; i < N.length; i++) if (x <= N[i][0]) return kar(N[i - 1][1], N[i][1], yumusak(x, N[i - 1][0], N[i][0])); return N.at(-1)[1]; };
const guney = ara([[-900, 330], [-600, 296], [-480, 316], [-380, 286], [-290, 250], [-200, 243], [130, 243], [210, 236], [300, 268], [400, 322], [470, 250], [560, 130], [700, 60], [1200, 40]]);
const kuzey = ara([[-900, -250], [-700, -214], [-560, -180], [-420, -150], [-300, -152], [-200, -182], [-110, -226], [-50, -243], [70, -243], [120, -262], [200, -400], [300, -590], [400, -850], [520, -1250], [900, -2200]]);
/** Kıyı: rıhtım kenarı 1,9 m; köprü başında yol 3,05 m'ye çıkar; gerisi gerçek yükselti. */
const h = (x, z) => {
  const d = z > 0 ? z - guney(x) : kuzey(x) - z;
  if (d < 0) return kar(-1.4, -7, yumusak(-d, 0, 14));
  const yol = yumusak(17 - Math.abs(x), 0, 6) * yumusak(46 - d, 0, 30), duz = kar(kar(1.9, 2.9, yumusak(d, 4, 40)), 3.05, yol);
  const g = Math.max(duz, ham(x, z) - 0.5); return kar(duz, g, yumusak(d, 46, 150));
};
// ---- mahalleler: sokak ızgarası, küçük sapmalarla
const TAS = ['4/kagir-sira-ev', '4/kagir-sira-ev-fener', '4/kagir-apartman', '4/kagir-apartman-is-hani', '4/ev7-kagir-dar'], AHSAP = ['4/ev7-hardal', '4/ev7-iki-cumba', '4/ev7-dar', '4/ev7-tas-zemin', '4/ev7-yamac', '4/kagir-sira-ev', '4/ev7-kirma'];
const mahalle = ({ alan: [x0, z0, x1, z1], aci, en, boy, tip, uygun, buyuk = 1, doluluk = 0.93 }) => {
  const out = [], c = Math.cos(derece(aci)), s = Math.sin(derece(aci)), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, R = Math.hypot(x1 - x0, z1 - z0) / 2;
  for (let v = -R, j = 0; v < R; v += boy, j++) for (let u = -R + (j % 3) * 2; u < R; u += en) {
    const p = u + f.ara(-0.4, 0.4), q = v + f.ara(-0.8, 0.8), x = mx + p * c - q * s, z = mz + p * s + q * c;
    if (x < x0 || x > x1 || z < z0 || z > z1 || f() > doluluk || !uygun(x, z)) continue;
    const sb = buyuk * f.ara(0.94, 1.12); out.push({ m: f.sec(tip), x, z, r: -aci + (j % 2 ? 0 : 180) + f.ara(-3, 3), s: sb, sy: f.ara(0.85, 1.2), dy: -0.5 - buyuk * 0.6, lod: 'uzak', modul: true });
  }
  return out;
};
const YC = [41, 384], SM = yer(41.0162, 28.9639), GK = yer(41.02564, 28.97411), BK = yer(41.0128, 28.9643), NO = yer(41.0106, 28.9714), AS = yer(41.0086, 28.98), KA = yer(41.027, 28.981), AC = yer(41.0242, 28.9709), RP = yer(41.01755, 28.9688);
const uzak = (x, z, [a, b], r) => Math.hypot(x - a, z - b) > r;
const guneyUygun = (x, z) => z > guney(x) + 16 && uzak(x, z, YC, 66) && uzak(x, z, SM, 78) && uzak(x, z, NO, 48) && uzak(x, z, BK, 30) && uzak(x, z, RP, 34) && !(x > -118 && x < 104 && z < 372) && !(Math.abs(x + 40) < 78 && Math.abs(z - 470) < 40);
const kuzeyUygun = (x, z) => z < kuzey(x) - 13 && uzak(x, z, GK, 16) && uzak(x, z, KA, 40) && uzak(x, z, AC, 26) && !(Math.abs(x) < 26 && z > -292);
// ---- kalabalık şeritleri: x, yön (+1 Eminönü'ne), yanal pay
const SERIT = [[6.15, 1], [5.2, -1], [4.0, 1], [3.2, -1], [2.45, 1], [-2.45, -1], [-3.2, 1], [-4.0, -1], [-5.2, 1], [-6.15, -1]];
/** Gişede tahsildarlara yer açılır */
const serX = (x, z) => { const w = yumusak(13 - Math.abs(Math.abs(z) - 231), 0, 6), m = Math.abs(x), s = Math.sign(x); return s * (m === 2.45 ? m - 0.1 * w : m === 3.2 ? m + 0.36 * w : m === 4.0 ? m + 0.1 * w : m === 5.2 ? m + 0.3 * w : m); };
const seritYol = (x, yon, z0, z1) => { const p = []; for (let z = z0; z < Math.min(z1, 238); z += 7) p.push([serX(x, z), z, kot(z) + (Math.abs(x) > 4.3 ? BO : 0)]); if (z1 >= 238) p.push([x * 0.98, 238, 3.1 + (Math.abs(x) > 4.3 ? BO : 0)], [x * 1.25, 247], [x * 2 - 2, 268], [x * 3.2 - 8, 300], [x * 2.2 - 20, 340]); return yon > 0 ? p : p.reverse(); };
const TUR = [
  ['4-efendi', '4-esnaf', '4-musluman-kadin-ferace', '4-hamal-yuklu', '4-rum-erkek', '4-softa', '4-efendi'],
  ['4-rum-erkek', '4-alim', '4-esnaf', '4-musluman-kadin-carsaf', '4-efendi', '4-kayikci', '4-pera-ziyaretci'],
  ['4-hamal-yuklu', '4-kayikci', '4-esnaf', '4-asker', '4-rum-erkek', '4-efendi'],
  ['4-esnaf', '4-efendi', '4-yahudi-erkek', '4-hamal-yuklu', '4-kayikci', '4-softa'],
];
/** Köprü üstünde duran kişi: [x, z, yön, y] */
const K = (...L) => L.map(([x, z, r = 0]) => [x, z, r, kot(z) + (Math.abs(x) > 4.3 ? BO : 0)]);
const RENK = ['#ffffff', '#e8dccb', '#cfd6dd', '#f3e6d2', '#d9cfc4', '#eee3da', '#d5dbd0', '#fff2e0'];
const D0 = [24.45, 140]; // vapurun iskeledeki yeri
const yolcu = (i) => ({ ad: `yolcu${i}`, kim: [['4-efendi', '4-musluman-kadin-ferace', '4-esnaf', '4-softa'], ['4-rum-erkek', '4-pera-ziyaretci', '4-frenk-kadin', '4-efendi'], ['4-efendi', '4-kayikci', '4-musluman-kadin-carsaf', '4-asker', '4-rum-erkek']][i], yerler: dizi(12, (k) => [15.6 - (k % 3) * 0.9 - i * 0.1, 131 - k * 0.8, 90, 1.5]), yap: 'dur', klipler: ['yuru', 'dur'], hiz: 1.2, renk: RENK[i * 2 + 1], tohum: 70 + i });
export default {
  id: 'galata-koprusu', ad: 'Galata Köprüsü', tarih: '1880’ler', odak: [8, 212], yaricap: 112, yakinMenzil: 60, ortaMenzil: 260, hucre: 330,
  gok: { hdr: 'ogleden', gunes: { az: 252, yuk: 30, guc: 8.5, renk: '#ffdcae' }, siddet: 1, sis: { renk: '#cfd3cf', uzak: 2600, tavan: 330 }, pozlama: 0.62 },
  zemin: { kare: [-150, -330, 230, 390], adim: 5, uzak: 1500, buyume: 1.12, h, kat: ['arnavut', 'kuru-toprak', 'kiyi', 'ot'], olcek: [3, 3.4, 3, 3.2],
    agirlik: (x, z, y) => { const n = fbm(x / 14, z / 14, 3, 4), d = z > 0 ? z - guney(x) : kuzey(x) - z; return [1.5 - yumusak(n, 0.6, 0.85) * 0.9, 0.35 + yumusak(n, 0.5, 0.75) * 1.1, 2.4 * (1 - yumusak(y, 0.4, 1.4)), 0.8 * yumusak(d, 120, 320) * yumusak(n, 0.4, 0.6)]; } },
  deniz: { y: 0, dalga: 0.1, yon: 240, renk: '#12393f', sig: '#4b7d74', berrak: 0.5, kopuk: 0.7 },
  yapilar: () => [
    ...dizi(12, (i) => ({ m: `#galata-koprusu/k${String(i).padStart(2, '0')}`, x: 0, y: 0, z: 0, modul: false })),
    { m: '#galata-koprusu/iskele-b', x: 12.8, y: 0, z: 140 },
    // Rıhtım: köprünün iki yanında düz taş kıyı
    ...[-1, 1].flatMap((s) => dizi(11, (i) => ({ m: '#galata-koprusu/rihtim', x: s * (21.6 + 12 * i), y: 1.95, z: 243.2, r: 180, sy: 1.35 }))),
    ...dizi(18, (i) => ({ m: '#galata-koprusu/rihtim', x: -104 + 12 * i, y: 1.95, z: -243.2 + (Math.abs(-104 + 12 * i) > 50 ? 0 : 0), r: 0, sy: 1.35 })).filter((o) => Math.abs(o.x) > 9 && o.x < 72 && o.x > -56),
    // Yeni Cami ve İstanbul yakası
    { m: '#galata-koprusu/yeni-cami', x: YC[0], z: YC[1], y: 3.2, r: -110 }, { m: '#galata-koprusu/misir', x: -40, z: 470, r: 209 }, { m: '#galata-koprusu/rustem', x: RP[0], z: RP[1], r: -110 },
    { m: '#galata-koprusu/suleymaniye', x: SM[0], z: SM[1], r: -109, dy: -2 }, { m: '#galata-koprusu/beyazit', x: BK[0], z: BK[1], r: 20 }, { m: '#galata-koprusu/nuruosmaniye', x: NO[0], z: NO[1], r: 58, dy: -2 }, { m: '#galata-koprusu/ayasofya', x: AS[0], z: AS[1], r: -115 },
    // Köprü başı meydanı: alçak dükkânlar, kahvehane, arkada evler
    ...dizi(8, (i) => ({ m: '#galata-koprusu/odali', x: 17 + i * 9.1, z: 326 - (i > 4 ? (i - 4) * 2.2 : 0), r: 180 - (i > 4 ? 12 : 0), modul: true })),
    ...dizi(6, (i) => ({ m: '#galata-koprusu/dukkan', x: -25 - i * 1.2, z: 268 + i * 9.2, r: 82, modul: true })),
    { m: '#galata-koprusu/kahve', x: -34, z: 257.5, r: 172 }, { m: '#galata-koprusu/kahve', x: -42, z: 258.5, r: 176 },
    ...dizi(9, (i) => ({ m: ['#galata-koprusu/sira-ev', '#galata-koprusu/hardal', '#galata-koprusu/cumba'][i % 3], x: -51 - i * 7.6, z: 262 + (i % 2) * 0.6, r: 180 + f.ara(-3, 3), modul: true })),
    ...dizi(9, (i) => ({ m: ['#galata-koprusu/cumba', '#galata-koprusu/sira-ev', '#galata-koprusu/hardal'][i % 3], x: -40 - i * 7.8, z: 288 + (i % 3) * 0.7, r: (i % 2) * 180, modul: true })),
    ...dizi(5, (i) => ({ m: ['#galata-koprusu/hardal', '#galata-koprusu/sira-ev'][i % 2], x: 96 + i * 7.6, z: 268 + i * 0.6, r: 180, modul: true })),
    ...mahalle({ alan: [-760, 244, -112, 640], aci: 14, en: 11, boy: 16, buyuk: 1.18, tip: AHSAP, uygun: guneyUygun }), ...mahalle({ alan: [104, 244, 520, 620], aci: -9, en: 11, boy: 16, buyuk: 1.15, tip: AHSAP, uygun: guneyUygun }), ...mahalle({ alan: [-112, 372, 104, 640], aci: 4, en: 10.4, boy: 15, buyuk: 1.12, tip: AHSAP, uygun: guneyUygun }), ...mahalle({ alan: [-820, 640, 620, 940], aci: 8, en: 16, boy: 25, tip: AHSAP, uygun: guneyUygun, buyuk: 1.65 }), ...mahalle({ alan: [520, 80, 760, 640], aci: -30, en: 15, boy: 24, tip: AHSAP, uygun: guneyUygun, buyuk: 1.45, doluluk: 0.6 }),
    // Karaköy ve Galata
    { m: '#galata-koprusu/kule', x: GK[0], z: GK[1], r: 29 }, { m: '#galata-koprusu/kilic-ali', x: KA[0], z: KA[1], r: 29 }, { m: '#galata-koprusu/arap', x: AC[0], z: AC[1], r: 40 },
    ...mahalle({ alan: [-330, -520, 210, -243], aci: -6, en: 11.6, boy: 18.5, tip: TAS, uygun: kuzeyUygun, buyuk: 1.14, doluluk: 0.96 }), ...mahalle({ alan: [-760, -560, -330, -150], aci: 12, en: 12.5, boy: 20, buyuk: 1.22, tip: [...TAS, ...AHSAP.slice(0, 3)], uygun: kuzeyUygun }), ...mahalle({ alan: [-620, -940, 330, -520], aci: 3, en: 17, boy: 26, tip: TAS, uygun: kuzeyUygun, buyuk: 1.6 }), ...mahalle({ alan: [210, -1300, 640, -390], aci: -24, en: 18, boy: 29, tip: [...TAS, ...AHSAP.slice(0, 2)], uygun: kuzeyUygun, buyuk: 1.7, doluluk: 0.8 }),
  ],
  esya: () => [
    // iskelede yük, köprüde satıcı eşyası
    { m: '!4-sandiklar', x: 15.9, z: 120.2, y: 1.5, r: 20 }, { m: '0/fici', x: 14.4, z: 119.4, y: 1.5, r: 0 }, { m: '@4-gaz-tenekesi', x: 13.6, z: 120.4, y: 1.5, r: 30 }, { m: '@4-kestane', x: 5.95, z: 199.5, y: kot(199.5) + BO, r: -90 }, { m: '@4-serbet-gugumu', x: -5.9, z: 225.7, y: kot(225.7) + BO, r: 100 }, { m: '@4-manav', x: -13.5, z: 251, r: 90 }, { m: '@4-manav', x: -14, z: 256, r: 84 },
    // Eminönü başında bekleyen arabalar, sergiler, rıhtımda yük
    ...dizi(5, (i) => ({ m: ['#galata-koprusu/fayton', '#galata-koprusu/kupa'][i % 2], x: 21 + i * 3.4, z: 270 + i * 0.5, r: 180 + f.ara(-6, 6) })),
    ...dizi(9, (i) => ({ m: '#galata-koprusu/sergi', x: 18 + i * 4.6, z: 257 + f.ara(-0.5, 0.5), r: 180 + f.ara(-5, 5), s: f.ara(0.94, 1.06) })), ...dizi(6, (i) => ({ m: '#galata-koprusu/sergi', x: 17 + i * 5.4, z: 291 + f.ara(-0.5, 0.5), r: f.ara(-5, 5) })), ...dizi(4, (i) => ({ m: '#galata-koprusu/sergi', x: -17.5 - i * 0.7, z: 262 + i * 5, r: 86 + f.ara(-4, 4) })),
    ...dizi(14, (i) => ({ m: ['!4-sandiklar', '0/fici', '!4-sandiklar', '@4-gaz-tenekesi'][i % 4], x: 17 + i * 4.1 + f.ara(-0.9, 0.9), z: 246.4 + f.ara(-0.7, 1.4), r: f() * 360 })), { m: '#galata-koprusu/direk', x: 15, z: 246.2 }, { m: '#galata-koprusu/direk', x: 17.7, z: 117.9, y: 1.5 },
    // kayıklar: köprü altında, iskele ucunda, rıhtım boyunca
    ...dizi(26, (i) => { const s = i % 2 ? 1 : -1, x = s * (24 + Math.floor(i / 2) * 4.4 + f.ara(-1, 1)); return { m: f.sec(['#galata-koprusu/kayik', '#galata-koprusu/kayik-cifte', '#galata-koprusu/kayik', '#galata-koprusu/kayik-pazar']), x, y: 0.02, z: 236.6 + f.ara(-1.4, 1), r: 180 + f.ara(-14, 14) }; }),
    ...dizi(7, (i) => ({ m: ['#galata-koprusu/kayik-mavna', '#galata-koprusu/kayik-pazar'][i % 2], x: -16 - (i % 3) * 5.6, y: 0.02, z: 206 - i * 13, r: f.ara(-20, 20) })),
    ...dizi(5, (i) => ({ m: '#galata-koprusu/kayik', x: 12 + i * 3.1, y: 0.02, z: 172 + (i % 2) * 2.2, r: 170 + f.ara(-25, 25) })),
    { m: '#galata-koprusu/gemi-idare', x: -46, y: 0, z: 96, r: 4 }, { m: '#galata-koprusu/gemi-posta', x: 330, y: 0, z: -60, r: 150 }, { m: '#galata-koprusu/gemi-brik', x: 178, y: 0, z: -150, r: 40 }, { m: '#galata-koprusu/gemi-brik', x: 255, y: 0, z: -235, r: 200 }, { m: '#galata-koprusu/gemi-brik', x: 300, y: 0, z: 190, r: -70 }, { m: '#galata-koprusu/gemi-brik', x: -150, y: 0, z: -40, r: 100 }, { m: '#galata-koprusu/kayik-perame', x: 96, y: 0, z: -110, r: 60 }, { m: '#galata-koprusu/kayik-perame', x: 150, y: 0, z: 205, r: 160 }, { m: '#galata-koprusu/kayik-perame', x: -92, y: 0, z: 170, r: 30 },
  ],
  agac: () => [
    ...[[-14, 336], [80, 334], [92, 350], [-36, 352], [108, 300]].map(([x, z]) => ({ m: '0/cinar-olgun', x, z, r: f() * 360, s: f.ara(0.62, 0.8), dy: -0.3, lod: 'orta' })),
    ...serp({ alan: [-760, 262, 700, 940], n: 210, ara: 15, tohum: 5, uygun: (x, z) => (guneyUygun(x, z) || Math.hypot(x - SM[0], z - SM[1]) < 90 ? yumusak(fbm(x / 90, z / 90, 3, 7), 0.4, 0.62) : 0) }).map((p) => ({ m: p.u < 0.55 ? '0/servi-olgun' : '0/cinar-olgun', x: p.x, z: p.z, r: p.a, s: p.u < 0.55 ? 0.7 + p.v * 0.4 : 0.55 + p.v * 0.25, dy: -0.4, lod: 'uzak' })),
    ...serp({ alan: [-760, -900, 420, -270], n: 90, ara: 18, tohum: 6, uygun: (x, z) => (kuzeyUygun(x, z) ? yumusak(fbm(x / 80, z / 80, 3, 3), 0.48, 0.66) : 0) }).map((p) => ({ m: p.u < 0.5 ? '0/servi-olgun' : '0/cinar-olgun', x: p.x, z: p.z, r: p.a, s: 0.6 + p.v * 0.25, dy: -0.4, lod: 'uzak' })),
  ],
  hareketli: [
    ...dizi(2, () => ({ m: '#galata-koprusu/vapur-b', ad: 'vapur', x: D0[0], y: 0, z: D0[1], r: 180, yuz: 0.5 })),
    { m: '#galata-koprusu/tahta', ad: 'tahta', x: 18.85, y: 1.45, z: 135.6, eg: [0, 4] },
    // Köprüden geçen arabalar: sağdan gider; at ve sürücü betikle arabaya bağlı
    ...dizi(8, (i) => { const g = i % 2 === 0, x = g ? -1.18 : 1.18, p = []; for (let z = -238; z <= 238; z += 17) p.push([x, z, kot(z)]); const son = [[x, 244], [x * 2 - 1, 268], [x - 12, 300], [x - 22, 352], [x - 30, 390]], bas = [[x * 3, -330], [x, -262], [x, -243]]; const Y = [...bas, ...p, ...son]; return { m: ['#galata-koprusu/fayton', '#galata-koprusu/kupa', '#galata-koprusu/fayton', '#galata-koprusu/yuk-arabasi'][Math.floor(i / 2) % 4], ad: 'araba', x: 0, y: 0, z: 0, yol: g ? Y : [...Y].reverse(), hiz: 1.75, bas: (g ? 36 : 147) + Math.floor(i / 2) * 181 }; }),
    ...[[[46, 60], [90, 170], [60, 214]], [[-20, 60], [-60, 150], [-34, 214]], [[38, 118], [120, 40], [190, 90]], [[60, 190], [70, 120], [140, -10]], [[-24, 180], [-70, 60], [-40, -60]], [[36, 172], [30, 206], [52, 222]], [[120, 214], [150, 120], [90, -20]], [[-90, 30], [-30, 110], [-70, 215]]].map((y, i) => ({ m: i % 3 === 1 ? '#galata-koprusu/kayik-pazar' : i % 3 ? '#galata-koprusu/kayik-cifte' : '#galata-koprusu/kayik', ad: 'kayik', x: 0, y: 0.02, z: 0, yol: y.map(([a, b]) => [a, b, 0.02]), hiz: 1.15, dongu: 'gitgel', bas: i * 23, yuz: 1, kurek: { en: i % 3 === 1 ? 1.35 : 0.72, sn: 2.5, aci: 24, kalk: 0.14 } })),
  ],
  aksesuar: { onluk: { m: '#galata-koprusu/onluk', kemik: 'govde' }, semsiye: { sekil: 'semsiye', kemik: 'govde', renk: '#d9d2c2', yer: [-0.17, -0.08, 0.12], don: [8, 0, 6] }, karasemsiye: { sekil: 'semsiye', kemik: 'govde', renk: '#35302c', yer: [-0.17, -0.08, 0.12], don: [6, 0, 8] } },
  kalabalik: () => [
    // Köprüde sekiz yürüyüş şeridi, bir baştan öbürüne
    ...SERIT.map(([x, yon], i) => ({ ad: `akis${i}`, kim: TUR[i % 4], n: Math.abs(x) === 2.45 ? 92 : 118, yol: seritYol(x, yon, -238, 300), yay: Math.abs(x) < 3 ? 0.16 : 0.32, dongu: 'sar', hiz: 1.02 + (i % 3) * 0.1, renk: RENK[i % 8], tohum: 100 + i })),
    ...[[1, 'semsiye'], [3, 'karasemsiye'], [6, 'semsiye'], [9, 'karasemsiye']].map(([k, a], i) => ({ ad: `semsiyeli${i}`, kim: [['4-musluman-kadin-ferace', '4-frenk-kadin'], ['4-rum-erkek', '4-pera-ziyaretci', '4-efendi']][i % 2], n: 15, yol: seritYol(...SERIT[k], -238, 300), yay: 0.2, dongu: 'sar', hiz: 1.0 + (k % 3) * 0.1, tohum: 180 + i, aksesuar: [a] })),
    // Mürüriye tahsildarları ve para verenler
    { ad: 'tahsildar', kim: '4-efendi', yerler: K([-2.9, 229.7, 172], [2.9, 230.6, 190], [0, 231.6, 180], [-4.72, 231.4, 150], [4.72, 229.2, 205], [2.9, -231, 0], [-2.9, -230, 10], [0, -233.4, 0], [-4.72, -231, 0]), yap: 'dur', aksesuar: ['onluk'] },
    { ad: 'odeyen', kim: ['4-esnaf', '4-musluman-kadin-ferace', '4-rum-erkek', '4-hamal-yuklu'], yerler: K([-2.95, 228.6, -4], [2.85, 229.4, 4], [-4.75, 230.2, -8], [4.8, 228.1, 8], [-2.85, 227.6, 6], [2.95, 228.3, -10]), yap: 'dur', renk: '#ece2d4' },
    // Satıcılar ve oyalananlar
    { ad: 'simitci', kim: '4-simitci', yerler: [...K([4.75, 225.6, 214], [-4.7, 188.5, 70]), [13.5, 145.2, 70, 1.5], [6, 254, 200, 2.9]], yap: 'dur' }, { ad: 'serbetci', kim: '4-seyyar-satici', yerler: [...K([-5.35, 226.4, 128], [6.35, 199.6, -90]), [15.4, 126.6, 60, 1.5]], yap: 'dur' },
    { ad: 'olta', kim: '4-balik-oltasi', yerler: K([-6.35, 206, -90], [-6.35, 203.6, -90], [-6.35, 196.4, -86], [6.35, 186, 90], [6.35, 181.5, 94], [-6.35, 174, -90], [6.35, 124, 90]) },
    { ad: 'seyir', kim: ['4-efendi', '4-frenk-kadin', '4-rum-erkek', '4-pera-ziyaretci', '4-esnaf'], yerler: K([6.42, 172.5, 90], [6.42, 171.7, 84], [6.4, 168, 96], [6.42, 148.4, 88], [6.42, 147.5, 92], [6.4, 141, 80], [6.42, 134.2, 90], [6.4, 133.3, 95], [-6.42, 184.4, -90], [-6.42, 183.5, -84], [6.4, 194.6, 80], [6.4, 217.4, 90], [6.42, 216.5, 80]), yap: 'dur', renk: '#e6dccf' },
    { ad: 'asker', kim: '4-asker', yerler: [...K([6.2, 222.6, -120], [-6.2, 219, 60]), [9.4, 247.5, 200, 2.7]], yap: 'dur' }, { ad: 'hamalbek', kim: '4-hamal', yerler: [...K([-6.2, 193, 90], [-6.15, 191.7, 70]), [13.1, 121.8, 20, 1.5], [12, 123, 60, 1.5], [24.4, 250, 190, 2.4], [33, 249.4, 150, 2.4], [41.5, 250.2, 200, 2.4]], yap: 'dur' },
    { ad: 'dilenci', kim: '4-dilenci', yerler: K([6.45, 204.4, -90], [-6.45, 211.8, 90]) }, { ad: 'kopek', kim: '0-kopek-uyuyan', yerler: [...K([5.9, 209.4, 40], [-5.7, 223.1, 200]), [12.2, 158.3, 60, 1.5]] },
    // Eminönü meydanı
    { ad: 'meydan', kim: ['4-esnaf', '4-hamal-yuklu', '4-efendi', '4-musluman-kadin-ferace', '4-kayikci', '4-softa'], n: 170, alan: [-22, 246, 78, 318], yap: 'yuru', renk: '#eee4d6', tohum: 31 },
    // İskele
    { ad: 'iskele', kim: ['4-esnaf', '4-efendi', '4-musluman-kadin-carsaf', '4-rum-erkek'], n: 14, alan: [12.6, 118.5, 17.4, 162], yap: 'yuru', renk: '#e9dfd2', tohum: 44 },
    { ad: 'bekleyen', kim: ['4-musluman-kadin-ferace', '4-efendi', '4-rum-erkek', '4-softa', '4-frenk-kadin'], yerler: [[12.6, 147.6, 60], [12.5, 143.6, 100], [12.7, 139.8, 70], [12.6, 134.9, 90], [13.4, 134.2, 40], [12.5, 128.4, 100], [16.9, 146.9, 70], [17.2, 145.9, 130], [17.1, 128.6, 90], [16.3, 127.7, 20]].map((p) => [...p, 1.5]), yap: 'dur' },
    { ad: 'cimaci', kim: '4-kayikci', yerler: [[17.5, 158.9, 100, 1.5], [17.5, 129.4, 80, 1.5]], yap: 'dur', klipler: ['dur', 'cek'] },
    yolcu(0), yolcu(1), yolcu(2),
    // Vapurda hep kalanlar: üst güverte, kıç tentesi, kaptan köprüsü. Yer (x, z) vapurun kendi eksenindedir; betik taşır
    ...dizi(2, (v) => ({ ad: `guverte${v}`, kim: ['4-efendi', '4-rum-erkek', '4-pera-ziyaretci', '4-frenk-kadin', '4-esnaf', '4-musluman-kadin-ferace'], yerler: [[-2.5, -8.2, -90, 3.68], [-2.5, -9.1, -80, 3.68], [-2.45, -11.6, -96, 3.68], [-2.5, -14.3, -90, 3.68], [2.5, -10.4, 90, 3.68], [2.5, -13.2, 90, 3.68], [-2.5, 6.6, -80, 3.68], [-2.45, 5.6, -90, 3.68], [2.5, 7.3, 90, 3.68], [1.1, 8.6, 10, 3.68], [-0.8, 8.7, -5, 3.68], [-4.6, 1.3, -60, 4.36], [0.6, -22.4, 180, 1.62], [-1.2, -20.2, 200, 1.55]], yap: 'dur', tohum: 210 + v, renk: v ? '#e2d8cc' : '#f2e8dc' })),
    ...dizi(2, (v) => ({ ad: `oturan${v}`, kim: ['!4-kisi-oturan', '!4-kisi-oturan-2'], yerler: [[-1.4, 7.2, 1], [0.1, 7.2, 1], [1.3, 7.2, -1], [-0.6, 9.6, 1], [1.2, 9.6, 1], [-1.3, 9.6, -1], [0.5, 12, 1], [-1.2, 12, -1], [0.9, 12, -1], [-0.2, 14.4, -1], [1.4, 14.4, -1], [-1.5, 14.4, 1]].map(([x, b, s]) => [x, -b + s * 0.38, s > 0 ? 0 : 180, 3.68]), yap: 'dur', tohum: 220 + v })),
    // Arabacılar, atlar, kürekçiler
    { ad: 'arabaci', kim: ['!4-kisi-oturan', '!4-kisi-oturan-2'], yerler: dizi(8, (i) => [0, 200 + i, 0, 3]), yap: 'dur', tohum: 9, renk: '#b9b2a8' }, { ad: 'musteri', kim: ['!4-kisi-oturan-2', '!4-kisi-oturan'], yerler: dizi(4, (i) => [0, 200 + i, 0, 3]), yap: 'dur', tohum: 12 },
    { ad: 'at', kim: '0-at-doru', yerler: dizi(16, (i) => [0, 200 + i, 0, 3]), yap: 'yuru', klipler: ['yuru'], hiz: 1.75, tohum: 5 }, { ad: 'atbek', kim: '0-at-doru', yerler: dizi(10, (i) => [21 + Math.floor(i / 2) * 3.4 + (i % 2 ? 0.48 : -0.48), 267.2 + Math.floor(i / 2) * 0.5, 180]), yap: 'dur', tohum: 6 },
    { ad: 'kurekci', kim: ['!4-kisi-oturan', '!4-kisi-oturan-2'], yerler: dizi(8, (i) => [60, 100 + i, 0, 0]), yap: 'kurek', tohum: 15 },
  ],
  hava: [
    { tur: 'duman', ad: 'baca', yerler: [[24, 13, 138], [25, 13, 138]], n: 30, boyut: [0.7, 7], omur: 11, hiz: 1.5, yogun: 0.62, renk: '#4d4a47', ruzgar: [1.5, 0, -0.5] },
    { tur: 'duman', yerler: [[-46, 13.4, 96], [330, 20, -60]], n: 18, boyut: [0.8, 9], omur: 14, hiz: 1.2, yogun: 0.4, renk: '#5a5652', ruzgar: [1.5, 0, -0.5] },
    { tur: 'duman', yerler: [[5.95, kot(199.5) + 0.9, 199.5], [-34, 10, 260]], n: 12, boyut: [0.12, 1.1], omur: 5, hiz: 0.7, yogun: 0.3 },
    { tur: 'kus', yer: [24, 15, 176], r: 34, n: 16, boy: 1.1 }, { tur: 'kus', yer: [-30, 20, 120], r: 60, n: 12, boy: 1.1 },
    { tur: 'bayrak', yerler: [[17.7, 9.9, 117.9], [15, 10.9, 246.2]], boyut: [1.7, 1.1], renkler: ['#a3231e', '#f0e8da'], desen: 'ay', aci: 70 },
  ],
  bilgi: [
    { baslik: 'Köprü parası', metin: 'Beyaz önlüklü tahsildarlar köprünün iki başında durur, geçen herkesten müruriye alırdı. 1845 tarifesinde yaya 5 para, yüklü yaya 10, yüklü hayvan 20, araba 100 para öderdi. Para 31 Mayıs 1930’a kadar toplandı.', yer: [0, 5.4, 231.5], duzey: 'belgeli', kaynak: [{ ad: 'Wikipedia, Galata Bridge', url: 'https://en.wikipedia.org/wiki/Galata_Bridge' }, { ad: 'Vikipedi, Galata Köprüsü', url: 'https://tr.wikipedia.org/wiki/Galata_K%C3%B6pr%C3%BCs%C3%BC' }], menzil: 16 },
    { baslik: 'Dubaların üstünde bir köprü', metin: 'Bu, aynı yerdeki üçüncü köprü. İngiliz G. Wells şirketi 1875’te tamamladı: 480 metre boyunda, 14 metre eninde, 24 demir dubanın üstünde yüzerdi. 1912’de yerine yenisi konunca Haliç’in yukarısına çekildi.', yer: [-6.4, 5.7, 186], duzey: 'belgeli', kaynak: [{ ad: 'Wikipedia, Galata Bridge', url: 'https://en.wikipedia.org/wiki/Galata_Bridge' }], menzil: 14 },
    { baslik: 'Köprüye bitişik iskele', metin: 'Boğaz vapurları köprünün yanına bağlı yüzer iskelelere yanaşırdı; dönemin fotoğraflarında yeşil çatılı ahşap bekleme salonları görülür. İskelenin ölçüsü ve merdivenin yeri temsilîdir.', yer: [13.2, 4.3, 131.6], duzey: 'tahmin', kaynak: [{ ad: 'Abdullah Biraderler, Şirket-i Hayriye vapuru (1880–1893), Library of Congress', url: 'https://www.loc.gov/pictures/collection/ahii/' }], menzil: 16 },
    { baslik: 'Köprüden geçenler', metin: 'Edmondo De Amicis 1874’te köprünün üstünde durup geçenleri seyretmişti: hamallar, dervişler, tahtırevandaki hanımlar, askerler, Rum, Ermeni ve Yahudi tüccarlar yan yana akardı. Onun anlattığı, bir önceki ahşap köprüydü; kalabalık yeni köprüde de aynıydı.', yer: [5.6, 5.6, 208], duzey: 'belgeli', kaynak: [{ ad: 'Edmondo De Amicis, Constantinopoli (1877), Köprü bölümü', url: 'https://www.gutenberg.org/ebooks/search/?query=De+Amicis+Constantinople' }], menzil: 14 },
    { baslik: 'Yeni Cami', metin: 'Eminönü kıyısındaki caminin yapımına 1597’de Safiye Sultan’ın isteğiyle başlandı, yarım kaldı; Turhan Sultan 1663’te bitirtti. 1880’lerde önünde dükkânlar, arabalar ve satıcılar vardı.', yer: [9.6, 5.4, 246], duzey: 'belgeli', kaynak: [{ ad: 'Wikipedia, New Mosque (Istanbul)', url: 'https://en.wikipedia.org/wiki/New_Mosque_(Istanbul)' }], menzil: 18 },
  ],
  gez: { baslangiclar:  {abdullah:  [15, 150, 167]}, baslangic: [-4.2, 212, 8, kot(212)], alan: [-24, 100, 40, 300], adim: 0.25 },
  pisir: { zeminYogun: 0.5 },
  cekim: {
    'galata-koprusu': { yol: [{ p: [34, 15, 150], b: [6, 5, 262], a: 42 }, { p: [-1.3, 5.0, 220.4], b: [6.4, 6.1, 262], a: 46 }, { p: [-2.6, 5.2, 215], b: [5, 6.2, 262], a: 46 }, { p: [-1.5, 4.95, 221.8], b: [8, 6.1, 262], a: 46 }], sure: 36, gelis: 6 },
    abdullah: { yol: [{ p: [70, 12, 214], b: [20, 3, 130], a: 40 }, { p: [15.3, 3.75, 152], b: [20.0, 3.4, 128], a: 50 }, { p: [15.9, 3.5, 149.5], b: [20.6, 3.6, 126], a: 50 }], sure: 40, gelis: 6 },
  },
  ses: { kalabalik: 0.75, deniz: 0.4, dalga: 0.25, marti: 0.55, at: 0.3, makine: 0.25, zil: 0.12, ruzgar: 0.15 },
  belge: { ozet: 'Sahne, 1875’te açılan üçüncü köprüyü gösterir. Köprünün boyu, eni, dubaları, korkuluğu ve gişeleri ölçü ve fotoğraflara dayanır; meydandaki dükkânlar, iskelenin ölçüsü ve tek tek insanlar temsilîdir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'Wikipedia, Galata Bridge', url: 'https://en.wikipedia.org/wiki/Galata_Bridge' }, { ad: 'Abdullah Biraderler, II. Abdülhamid albümleri, Library of Congress', url: 'https://www.loc.gov/pictures/collection/ahii/' }, { ad: 'Edmondo De Amicis, Constantinopoli (1877)' }],
    temsili: ['Eminönü ve Karaköy’deki sıradan evler ve dükkânlar', 'Yüzer iskelenin ölçüsü ve köprüye bağlanan merdiven', 'Rıhtımın düz taş kenarı', 'Tahsildar önlüğünün kesimi', 'Vapurun iskeledeki kısa bekleme süresi'] },
  ozel: 'galata-koprusu',
};
