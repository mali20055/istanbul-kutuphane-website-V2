// Haçlılar Haliç surunda, 12 Nisan 1204. Orijin: saldırılan kulenin dibi; −Z deniz (pusula 45°), +Z şehir, −X Blakhernai, +X Boğaz yönü.
// Clari §69–78, Villehardouin §236–244: gemiler ikişer bağlandı, direklerdeki köprülerden kuleye geçildi; kıyıdan merdiven ve sığınaklarla yüklenildi.
// Hareketi components/tarih/sahne/ozel/hacli-1204.ts yürütür: köprüden akan şövalyeler, merdivenler, koçbaşı, atılan taşlar.
import { rastgele, fbm, yumusak, dizi, serp, kar, arazi } from '../ortak.mjs';
import { KISI } from '../modeller/hacli-1204/figur.mjs';
const H = '#hacli-1204/', ham = arazi(41.0318, 28.95, 45), f = rastgele(1204);
const h = (x, z) => {
  const y = ham(x, z);
  if (z < -330) return y;
  if (z < 1.5) return Math.min(y, kar(-3.0, -6, yumusak(-z, 14, 60)));
  return kar(0.9, Math.max(1.2, y), yumusak(z, 7, 70));
};
// Gemiler: başları sura, ikişer ikişer. [x, z, düzey]; güverte kotları: bel 1,35 · baş 4,4 · kıç 4,95 · direk sahanlığı 17,2
const ZG = -24.3, GEMI = [[1.3, ZG, 'yakin'], [-7.5, ZG - 0.3, 'yakin'], [30, ZG + 0.4, 'yakin'], [38.8, ZG, 'yakin'], [-46.6, ZG, 'yakin'], [-55.4, ZG - 0.5, 'yakin'], [80, ZG, 'yakin'], [-101, ZG, 'yakin'], [-109.8, ZG, 'yakin'], [128, ZG, 'yakin'], [-150, ZG, 'yakin'],
  [62, -92, 'yakin', -8], [8, -128, 'yakin', 6], [-64, -110, 'yakin', 10], [-30, -190, 'yakin', 4], [70, -210, 'yakin', -6], [-120, -220, 'yakin', 12], [130, -170, 'yakin', -14]];
export const KOPRU = { x: 1.3, z: ZG + 2.35, y: 17.22, aci: 2.55 };
const sovalye = [KISI('sovalye-beyaz'), KISI('sovalye-mavi'), KISI('sovalye-kirmizi'), KISI('zirhli')], KK = ['kBeyaz', 'kMavi', 'kKirmizi'];
const evler = ['3/ev-iki-katli-gurfeli/balkonlu', '3/ev-uzun-besik-catili/konak'], YAKIN = [[13, 27, 184], [31, 25, 176], [50, 28, 190], [22, 43, 96], [41, 45, 178], [8, 44, 90], [59, 44, 100], [-16, 29, 172], [-22, 47, 88]];
const C = { clari: { ad: 'Robert de Clari, 73–78. bölümler (E. H. McNeal ve E. N. Stone çevirileri)', url: 'https://www.deremilitari.org/RESOURCES/SOURCES/clari3.htm' }, vil: { ad: 'Villehardouin, 1204 hücumu', url: 'https://sourcebooks.web.fordham.edu/source/4cde.asp' } };

export default {
  id: 'hacli-1204', ad: 'Haçlılar surda', tarih: '12 Nisan 1204', odak: [6, -9], yaricap: 46, yakinMenzil: 80, ortaMenzil: 230,
  gok: { hdr: 'gunduz', gunes: { az: 66, yuk: 34, guc: 8.0, renk: '#ffe6c2' }, siddet: 0.95, sis: { renk: '#c6ccd0', uzak: 2600, tavan: 260 }, pozlama: 0.6 },
  zemin: { kare: [-76, -14, 88, 30], adim: 2, uzak: 1500, buyume: 1.075, h, kat: ['yamac', 'toprak', 'kiyi', 'ot'], olcek: [9, 4, 3, 5],
    agirlik: (x, z, y) => { const n = fbm(x / 60, z / 60, 4, 4), b = fbm(x / 190, z / 190, 3, 12); const sehir = z > 4 ? 1 : 0; return [(0.8 - 0.45 * sehir) * yumusak(y, 1.2, 3.4), 0.3 + (0.7 + 0.7 * yumusak(n, 0.40, 0.6)) * (sehir ? 1.2 : yumusak(y, 1.6, 4)), 2.4 * (1 - yumusak(y, 0.9, 2.3)), sehir ? 1.1 * yumusak(fbm(x / 24, z / 24, 3, 14), 0.55, 0.68) * yumusak(z, 26, 40) : 0.5 * yumusak(b, 0.5, 0.64) * yumusak(y, 5, 16)]; } },
  deniz: { y: 0, dalga: 0.17, yon: 200, renk: '#0f3038', sig: '#3c7168', berrak: 0.38 },
  yapilar: () => [
    ...[-240, -192, -144, -96, -48, 0, 48, 96, 144, 192].map((x) => ({ m: '3/deniz-surlari/halic', x, y: 0, z: 0, r: 180, modul: false, lod: 'yakin' })),
    { m: H + 'ahsap-kat', x: 0, y: 0, z: 0, r: 180, lod: 'yakin' }, ...[-48, 48].map((x) => ({ m: H + 'ahsap-kat', x, y: 0, z: 0, r: 180, lod: 'yakin' })), ...[-144, -96, 96, 144].map((x) => ({ m: H + 'ahsap-kat', x, y: 0, z: 0, r: 180, lod: 'yakin' })),
    ...GEMI.map(([x, z, lod, r = 0]) => ({ m: H + 'gemi', x, y: 0, z, r, lod })),
    { m: H + 'kopru', x: KOPRU.x, y: KOPRU.y, z: KOPRU.z, r: 0, egX: KOPRU.aci, lod: 'yakin' }, { m: H + 'kopru', x: -46.6, y: 17.22, z: ZG + 2.35, r: 0, egX: 2.55, lod: 'yakin' }, { m: H + 'kopru', x: 38.8, y: 17.22, z: ZG + 2.35, r: 4, egX: -9, lod: 'yakin' }, { m: H + 'kopru', x: -101, y: 17.22, z: ZG + 2.35, r: 0, egX: 2.55, lod: 'yakin' },
    { m: '#halic-zinciri/venedik-demir', x: -26, y: 0, z: -33.2, r: 3, yuz: 1, lod: 'yakin' }, { m: '#halic-zinciri/venedik-demir', x: 61, y: 0, z: -33.6, r: -4, yuz: 1, lod: 'yakin' }, { m: '#halic-zinciri/venedik-demir', x: -78, y: 0, z: -33, r: 2, yuz: 1, lod: 'yakin' },
    { m: H + 'oruk-kapi', x: 12.6, y: 1, z: -0.05, r: 180, lod: 'yakin' }, { m: '#severus/saca', x: -16.5, y: 1, z: -5.5, r: 180, lod: 'yakin' },
    // sur ardı: kıyı mahallesi, yamaçta evler ve bir mahalle kilisesi
    ...serp({ alan: [-560, 18, 330, 640], n: 1500, ara: 11.5, tohum: 4, uygun: (x, z) => { if (z < 23 || YAKIN.some(([a, b]) => Math.hypot(x - a, z - b) < 13) || Math.hypot(x + 40, z - 62) < 20 || Math.hypot(x - 64, z - 92) < 20) return 0; const s = Math.abs(((x + z * 0.35 + 4000) % 58) - 29), q = Math.abs(((z - x * 0.12 + 4000) % 44) - 22); return s < 4.2 || q < 3.6 ? 0 : 0.55 + 0.45 * yumusak(fbm(x / 70, z / 70, 3, 9), 0.36, 0.5); } }).map((p) => ({ m: evler[Math.floor(p.u * evler.length)], x: p.x, z: p.z, r: 180 + Math.floor(p.v * 4) * 90 + (p.u * 10 % 1 - 0.5) * 22, s: 0.92 + (p.a % 40) / 260, dy: -0.9, lod: 'uzak' })), ...YAKIN.map(([x, z, r], i) => ({ m: evler[1], x, z, r, dy: -0.6, s: 0.86 + (i % 3) * 0.07, lod: 'orta' })),
    ...[[-40, 62, 205], [64, 92, 190], [-190, 210, 200]].map(([x, z, r]) => ({ m: '3/mouchliotissa', x, z, r, dy: -0.8, s: 1.1, lod: 'orta' })),
  ],
  esya: () => [
    // hücum merdivenleri
    ...[[18.2, 0], [21.3, 1.5], [8.4, -1]].map(([x, r]) => ({ m: H + 'merdiven', x, y: 1, z: -3.75, r, egX: 16, lod: 'yakin', gecilir: true })), { m: H + 'merdiven', x: 27.5, y: 1.06, z: -5.4, r: 82, egX: 90, lod: 'yakin', gecilir: true }, { m: H + 'merdiven', x: 54, y: 1, z: -3.75, r: 0, egX: 16, lod: 'orta', gecilir: true },
    // kıyıdaki siperler, döküntü, örtü dalları
    ...[[15.2, -9.0, 176], [18.4, -8.9, 184], [23.6, -8.8, 178], [44, -8.6, 182], [-9.6, -9, 180]].map(([x, z, r]) => ({ m: '3/kusatma-kulesi-ve-siper/mantelet', x, y: 1, z, r: r + 180 })),
    ...[[25.9, -9.2, 30], [10.4, -9.3, 110], [47.2, -2.0, 60]].map(([x, z, r]) => ({ m: '3/kusatma-kulesi-ve-siper/cali-yigini', x, y: 1, z, r, s: 0.8 })),
    ...dizi(11, (i) => ({ m: H + ['kalkan-beyaz', 'kalkan-mavi', 'kalkan-kirmizi'][i % 3], x: 7 + f() * 28, y: 1.1, z: -1 - f() * 8.2, r: f() * 360, egX: f() < 0.6 ? -86 : 84, lod: 'orta', gecilir: true })),
    { m: '3/harabe/yigin', x: 6.0, y: 0.9, z: -1.2, r: 0, s: 0.42 },
    ...dizi(14, (i) => ({ m: '0/ot-kenar', x: [-36, -31, -26, -10, -7, 7, 10.2, 15.5, 25, 31, 37, 42, 53, 57][i], y: 0.98, z: -0.28, r: (i % 2) * 180, s: 0.7 + 0.1 * (i % 4) })),
  ],
  agac: () => serp({ alan: [-900, -1400, 1100, 700], n: 900, ara: 16, tohum: 21, uygun: (x, z) => (z > 30 ? (Math.hypot(x, z) < 170 ? 0 : 0.35) : z < -480 && ham(x, z) > 3 ? yumusak(fbm(x / 120, z / 120, 3, 7), 0.38, 0.6) : 0) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/mese']), x: p.x, z: p.z, r: p.a, s: 0.55 + p.u * 0.45, dy: -0.6, lod: 'uzak' })),
  hareketli: () => [
    { m: H + 'kopru', ad: 'kopruB', x: -7.5, y: 17.22, z: ZG + 2.05, r: -3, egX: -4 }, { m: '#severus/koc', ad: 'koc', x: -16.5, y: 2.3, z: -5.3, r: 0 },
    ...dizi(3, (i) => ({ m: H + 'tas', ad: 'tas', x: 11 + i * 4, y: -8, z: -1 })),
  ],
  aksesuar: {
    kilic: { sekil: 'kilic', kemik: 'elSag', olcek: 0.85 }, balta: { sekil: 'balta', kemik: 'elSag' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, yay: { sekil: 'yay', kemik: 'elSol' }, kazma: { sekil: 'kazma', kemik: 'elSag' }, dan: { m: H + 'dan-baltasi', kemik: 'elSag', yer: [0, 0.05, 0.02], don: [0, 90, 0] },
    ...Object.fromEntries([['kBeyaz', 'beyaz'], ['kMavi', 'mavi'], ['kKirmizi', 'kirmizi']].map(([k, m]) => [k, { m: `${H}kalkan-${m}`, kemik: 'elSol', yer: [0, -0.02, 0.1], don: [0, 0, 0] }])),
    kUst: { m: H + 'kalkan-mavi', kemik: 'govde', yer: [0, 0.80, 0.16], don: [-84, 0, 0] },
  },
  kalabalik: () => [
    // köprüden kuleye akan sıra (betik yürütür): sahanlık → köprü → kulenin üstü → aşağı kat
    { ad: 'kopru', kim: sovalye, yerler: dizi(20, (i) => [KOPRU.x, KOPRU.z + i * 0.8, 0, 17.2]), yap: 'yuru', aksesuar: KK, tohum: 3 },
    { ad: 'direkte', kim: sovalye, yerler: [[-8.5, ZG - 0.9, 20, 17.2], [-6.6, ZG + 1.3, -10, 17.2], [-7.9, ZG + 1.6, 5, 17.2]], yap: 'alkis', aksesuar: ['kilic', 'balta'], tohum: 4 },
    // kulenin ahşap katında boğuşma
    { ad: 'kule-sov', kim: [KISI('sovalye-beyaz'), KISI('zirhli'), KISI('sovalye-kirmizi'), KISI('sovalye-mavi')], yerler: [[0.1, -4.3, -72, 16.37], [2.9, -4.4, 74, 16.37], [-0.6, -2.7, -58, 16.37], [1.0, -2.0, 6, 16.37]], yap: 'dovus', aksesuar: ['kilic', 'balta'], tohum: 5 },
    { ad: 'vareg', kim: KISI('vareg'), yerler: [[-1.1, -4.0, 108, 16.37], [-1.9, -2.4, 112, 16.37], [3.45, -3.1, 205, 16.37], [0.5, -0.7, 172, 16.37], [-2.9, -4.5, 88, 16.37], [1.5, -0.4, 190, 16.37]], yap: 'dovus', aksesuar: ['dan'], tohum: 6 },
    { ad: 'rum-kule', kim: ['3-savunucu-rum-piyade'], yerler: [[-2.9, -1.1, 130, 16.37], [-1.2, -0.9, 150, 16.37], [3.4, 1.4, 190, 16.37], [-0.4, 1.0, 172, 16.37], [-2.4, 0.9, 150, 16.37]], yap: 'dovus', aksesuar: ['mizrak'], tohum: 7 },
    // surun yürüyüş yolu: okçular, taş atanlar, nöbetçiler
    { ad: 'sur-ok', kim: '3-savunucu-rum-piyade', yerler: [[6.2, 0.75, 172, 11], [9.9, 0.7, 186, 11], [13.4, 0.75, 170, 11], [16.3, 0.7, 192, 11], [23.6, 0.75, 180, 11], [27.4, 0.7, 168, 11], [31.5, 0.75, 188, 11], [36.2, 0.7, 176, 11], [-6.6, 0.7, 176, 11], [-11, 0.75, 190, 11], [-19, 0.7, 170, 11], [-24, 0.75, 184, 11], [45.9, -4.2, 200, 16.37], [49.6, -4.3, 188, 16.37], [-46, -4.2, 170, 16.37], [-49.4, -4.2, 176, 16.37]], yap: 'nisan', aksesuar: ['yay'], tohum: 8 },
    { ad: 'sur-er', kim: ['3-savunucu-rum-piyade', KISI('vareg'), '3-savunucu-rum-piyade'], yerler: [[7.7, 0.8, 176, 11], [18.6, 0.75, 180, 11], [20.6, 0.7, 184, 11], [21.9, 0.75, 172, 11], [8.7, 1.6, 160, 11], [25.2, 1.5, 200, 11], [11.8, 1.0, 180, 11], [14.8, 0.9, 184, 11], [-8.9, 0.8, 172, 11], [-15.2, 0.8, 180, 11], [5.2, 1.1, 175, 11], [10.8, 1.7, 168, 11], [17.4, 1.6, 182, 11], [22.6, 1.8, 190, 11], [-7.4, 1.4, 172, 11], [-13.2, 0.8, 188, 11], [-21.6, 0.9, 176, 11], [-27, 0.8, 170, 11], [47.2, -3.2, 175, 16.37], [-47.6, -3.4, 150, 16.37]], yap: 'dovus', aksesuar: ['mizrak', 'dan', 'mizrak'], tohum: 9 },
    // sur ardında koşan takviye ve bekleyenler
    { ad: 'takviye', kim: ['3-savunucu-rum-piyade', KISI('vareg')], n: 18, yol: [[62, 9.4], [30, 8.6], [8, 9.2], [4.6, 5.4], [8, 12], [30, 13], [62, 12.4]], hiz: 2.0, yap: 'kos', yay: 0.9, aksesuar: ['mizrak', 'dan'], tohum: 30 },
    // merdivenlerde tırmananlar (betik yürütür), diplerinde sıra bekleyenler
    { ad: 'tirman', kim: [KISI('zirhli'), KISI('cavus'), KISI('sovalye-mavi')], yerler: dizi(9, (i) => [[18.2, 21.3, 8.4][i % 3], -3.4, 0, 1 + i]), yap: 'yuru', aksesuar: ['kilic', null, 'kilic'], tohum: 10 },
    { ad: 'dip', kim: [KISI('cavus'), KISI('zirhli')], yerler: [[17.55, -4.25, 48, 1], [18.85, -4.25, -48, 1], [20.65, -4.25, 48, 1], [21.95, -4.25, -48, 1], [7.75, -4.25, 48, 1], [9.05, -4.25, -48, 1]], yap: 'tut', tohum: 11 },
    { ad: 'sira', kim: sovalye, yerler: [[18.0, -5.7, 4, 1], [19.1, -6.4, -10, 1], [17.2, -6.9, 14, 1], [21.0, -5.6, 6, 1], [22.1, -6.3, -14, 1], [20.4, -7.0, 8, 1], [8.2, -5.7, 0, 1], [9.6, -6.4, -12, 1], [7.2, -6.8, 18, 1]], yap: 'dur', klipler: ['alkis'], aksesuar: KK, tohum: 31 },
    // örülmüş kapı: kazma vuranlar, üstlerine kalkan tutanlar
    { ad: 'kazmaci', kim: [KISI('cavus'), KISI('zirhli')], yerler: [[11.9, -1.35, 12, 1], [13.35, -1.45, -10, 1], [12.6, -2.25, 2, 1]], yap: 'vur', aksesuar: ['kazma'], tohum: 12 },
    { ad: 'orten', kim: sovalye, yerler: [[10.9, -1.7, 40, 1], [14.5, -1.9, -40, 1], [11.6, -2.7, 14, 1], [13.8, -2.9, -16, 1]], yap: 'alkis', aksesuar: ['kUst'], tohum: 13 },
    // kıyı: okçular, bekleyen şövalyeler, yaralı taşıyanlar
    { ad: 'kiyi-ok', kim: [KISI('cavus'), KISI('zirhli')], yerler: [[14.7, -7.9, 10, 1], [16.3, -8.0, -8, 1], [18.9, -7.8, 4, 1], [23.1, -7.7, 12, 1], [24.4, -7.9, -20, 1], [43.6, -7.5, 5, 1], [-9.2, -8, 8, 1], [27.6, -8.3, -12, 1]], yap: 'nisan', aksesuar: ['yay'], tohum: 14 },
    { ad: 'bekleyen', kim: sovalye, yerler: [[29.2, -4.2, -60, 1], [30.8, -5.6, -72, 1], [30.4, -3.0, -80, 1], [32.2, -4.4, -64, 1], [33.4, -6.4, -76, 1], [34.0, -3.4, -88, 1], [40.6, -5.0, -84, 1], [41.8, -3.6, -96, 1]], yap: 'dur', aksesuar: KK, tohum: 15 },
    { ad: 'komutan', kim: KISI('sovalye-kirmizi'), yerler: [[26.4, -5.9, -48, 1]], yap: 'alkis', aksesuar: ['kilic'], tohum: 16 }, { ad: 'papaz', kim: '3-rahip', yerler: [[37.6, -5.2, -70, 1]], yap: 'dua', tohum: 17 },
    { ad: 'dusen', kim: [KISI('cavus'), KISI('zirhli')], yerler: [[24.6, -3.6, 130, 1], [10.6, -6.9, 60, 1], [16.4, -3.3, 200, 1]], yap: 'dus', tohum: 18 }, { ad: 'bakan', kim: '3-rahip', yerler: [[25.5, -4.3, -52, 1]], yap: 'egil', tohum: 19 },
    // koçbaşı ekibi sığınağın içinde
    { ad: 'kocbasi', kim: [KISI('cavus'), KISI('zirhli')], yerler: dizi(8, (i) => [-16.5 + (i % 2 ? 1.05 : -1.05), -8.6 + Math.floor(i / 2) * 1.75, i % 2 ? -14 : 14, 1]), yap: 'cek', tohum: 20 },
    // gemilerde: bizim güverte (kamera), baş kasaralar ve direk sahanlıkları
    { ad: 'guverte', kim: [KISI('cavus'), KISI('zirhli'), KISI('zirhli')], yerler: [[28.05, ZG + 9.5, -40, 4.72], [28.3, ZG + 6.2, -62, 4.55]], yap: 'nisan', aksesuar: ['yay'], tohum: 21 },
    { ad: 'gemi-ok', kim: [KISI('cavus'), KISI('zirhli')], yerler: [[0.2, ZG + 11.6, -14, 4.7], [2.4, ZG + 9.6, 24, 4.4], [2.6, ZG + 7.0, 40, 4.2], [-8.6, ZG + 9.8, -20, 4.4], [-6.4, ZG + 11.2, 10, 4.7], [38.2, ZG + 9.4, 10, 4.4], [40, ZG + 11, -20, 4.7], [-25.3, -15.4, 20, 1.55], [-26.6, -17.6, -20, 1.55]], yap: 'nisan', aksesuar: ['yay'], tohum: 22 },
    { ad: 'gemi-er', kim: [KISI('zirhli'), KISI('sovalye-mavi'), KISI('sovalye-beyaz'), KISI('cavus')], yerler: [[0.6, ZG + 7.2, 6, 4.2], [3.4, ZG + 3.6, 0, 1.35], [0.2, ZG + 4.6, 10, 1.35], [-0.6, ZG + 2.2, 170, 1.35], [2.8, ZG - 1.8, 60, 1.35], [-7.9, ZG + 6.6, 0, 4.2], [-5.6, ZG + 3, 20, 1.35], [-9.4, ZG + 1.2, -30, 1.35], [1.0, ZG - 7, 10, 4.95], [-7, ZG - 7.6, 0, 4.95], [30.9, ZG + 3.2, -10, 1.35], [28.8, ZG + 1.6, 20, 1.35], [37.6, ZG + 6.8, 0, 4.2]], yap: 'dur', klipler: ['alkis'], aksesuar: [...KK, 'mizrak'], oran: 0.75, tohum: 23 },
    { ad: 'tayfa', kim: KISI('cavus'), yerler: [[1.0, ZG + 13.0, 0, 5.02], [30.6, ZG + 12.6, 0, 5.0], [-7.2, ZG + 13, 10, 5.02]], yap: 'cek', tohum: 24 },
  ],
  hava: () => [
    { tur: 'kus', yer: [-30, 34, -80], r: 60, n: 12 },
    { tur: 'bayrak', yerler: [[1.3, 26.6, ZG + 0.4], [-46.6, 26.6, ZG + 0.4]], boyut: [2.8, 1.8], renkler: ['#8a1f22', '#c9a13a'], desen: 'duz', aci: 200 }, { tur: 'bayrak', yerler: [[-7.5, 26.6, ZG + 0.1], [30, 26.6, ZG + 0.8], [38.8, 26.6, ZG + 0.4]], boyut: [2.4, 1.5], renkler: ['#e6dfcf', '#a3261f'], desen: 'hac', aci: 200 }, { tur: 'bayrak', yerler: [[47, 21.2, 2.6], [-49, 21.2, 2.6], [-97, 21.2, 2.6]], boyut: [2.3, 1.5], renkler: ['#7d1a22', '#c9a13a'], desen: 'hac', aci: 200 },
    { tur: 'duman', ad: 'sehir-dumani', yerler: [[-34, 3, 40], [-78, 10, 92], [58, 4, 66], [-20, 14, 128]], n: 26, boyut: [3, 27], omur: 24, hiz: 1.9, yogun: 0.55, renk: '#4d4742', ruzgar: [-0.5, 0, -0.25] },
    { tur: 'ates', ad: 'zift', yerler: [[-10.6, 1, -5.6], [24.6, 1, -1.2]], boyut: 1.1 }, { tur: 'ates', ad: 'yanan', yerler: [[-34, 3.4, 40], [-31, 3.2, 43]], boyut: 3.2 }, { tur: 'duman', ad: 'zift-dumani', yerler: [[-10.6, 1.6, -5.6], [24.6, 1.4, -1.2]], n: 12, boyut: [0.5, 5], omur: 9, hiz: 1.5, yogun: 0.34, renk: '#3f3a36', ruzgar: [-0.4, 0, 0.1] },
    { tur: 'duman', ad: 'tas-tozu', yerler: [[12.6, 1.1, -1.7], [-16.5, 1.4, -0.8]], n: 9, boyut: [0.4, 2.2], omur: 4, hiz: 0.3, yogun: 0.2, renk: '#b9ab94', ruzgar: [-0.3, 0, -0.1] },
    { tur: 'ok', ad: 'ok0', nereden: [1.5, 18.4, -24, 2], nereye: [16, 12, 1, 8], n: 26, kavis: 1.4, omur: 1.0, ara: 2.6 }, { tur: 'ok', ad: 'ok1', nereden: [20, 2.6, -8, 5], nereye: [20, 12.4, 1, 9], n: 30, kavis: 1.8, omur: 0.9, ara: 2.2 }, { tur: 'ok', ad: 'ok2', nereden: [22, 13, 0.6, 10], nereye: [24, 2, -14, 9], n: 34, kavis: 1.2, omur: 1.0, ara: 2.4 }, { tur: 'ok', ad: 'ok3', nereden: [-8, 12.6, 0.6, 5], nereye: [-6, 5, -18, 5], n: 26, kavis: 1.0, omur: 0.9, ara: 2.3 },
  ],
  bilgi: [
    { baslik: 'Direklere asılı köprüler', metin: 'Venedikliler serenleri direğe bağlayıp üstünü tahtayla döşedi, yanlarını deriyle örttü. Kuleler uzundu, tek geminin gücü yetmiyordu; bu yüzden gemiler ikişer bağlandı. Buradaki köprünün ölçüsü temsilîdir.', yer: [1.3, 6.4, -9.4], duzey: 'belgeli', kaynak: [C.clari, C.vil], menzil: 26 },
    { baslik: 'Kuleye ilk girenler', metin: 'Clari’ye göre kuleye ilk bir Venedikli atladı ve hemen öldürüldü. Ardından Andre d’Ureboise adlı bir Fransız şövalye geçti; balta ve kılıç darbelerine zırhı dayandı, savunanlar bir alt kata kaçtı.', yer: [3.9, 5.4, -5.6], duzey: 'belgeli', kaynak: [C.clari], menzil: 20 },
    { baslik: 'Örülmüş kapı', metin: 'Pierre d’Amiens’in adamları surla deniz arasındaki dar kıyıda, kanatları sökülüp önü örülmüş küçük bir kapı buldu. Duvarı balta, kılıç ve kazmalarla deldiler. İçeri ilk giren, Clari’nin kardeşi rahip Aleaumes oldu.', yer: [12.6, 3.9, -0.6], duzey: 'belgeli', kaynak: [C.clari], menzil: 16 },
    { baslik: 'Kulelere eklenen ahşap katlar', metin: 'İmparator V. Aleksios Dukas ilk hücumdan önce taş kulelerin üstüne ahşap katlar yaptırdı ve deriyle kaplattı. Clari beş, altı, yedi kattan söz eder; sahnede tek kat görünür.', yer: [6.8, 9.8, -1.2], duzey: 'belgeli', kaynak: [C.clari], menzil: 24 },
    { baslik: 'Sığınak altında koçbaşı', metin: 'Clari, surun dibini kazmak için yapılan üstü kapalı düzenekleri sayar. 9 Nisan’daki ilk hücumda bunlar iri taşlarla ezildi. Buradaki sığınak ve koçbaşı temsilîdir.', yer: [-13.2, 3.2, -6.4], duzey: 'temsili', kaynak: [C.clari], menzil: 18 },
  ],
  gez: { baslangic: [27.2, -6.9, -72, 1], alan: [-13.2, -10.2, 58, -0.4], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.35 },
  cekim: { haclilar: { yol: [{ p: [17, 24.2, -37], b: [0, 14.4, -10], a: 45 }, { p: [13.4, 19.7, -15.8], b: [1.3, 16.7, -6.9], a: 40 }, { p: [10.4, 19.5, -13.2], b: [1.0, 16.8, -5.8], a: 38 }], sure: 40, gelis: 7, dar: [{ p: [17, 23.6, -36], b: [0.8, 13.6, -12], a: 54 }, { p: [13.7, 20.0, -15.4], b: [1.3, 15.6, -6.6], a: 54 }] } },
  ses: { kalabalik: 0.75, dalga: 0.45, deniz: 0.3, ates: 0.25, cekic: 0.35, ruzgar: 0.35 },
  belge: { ozet: 'İkişer bağlanmış gemiler, direklerdeki köprüler, kulelerin ahşap katları, örülmüş kapı ve kıyıdaki dar şerit, hücuma katılan Clari ile Villehardouin’in anlattıklarına dayanır.', duzey: 'tahmin',
    kaynaklar: [C.clari, C.vil, { ad: 'T. F. Madden, “The Fires of the Fourth Crusade in Constantinople”, Byzantinische Zeitschrift 84/85 (1992)' }],
    temsili: ['Hücumun surdaki tam yeri; kaynaklar Blakhernai ile Evergetis Manastırı arasını verir', 'Köprünün, geminin ve ahşap katın ölçüleri', 'Sur modülleri, sur ardındaki evler ve kilise', 'Askerlerin giysi ve kalkan renkleri', 'Hücum merdivenleri, koçbaşı ve gemilerin sayısı'] },
  ozel: 'hacli-1204',
};
