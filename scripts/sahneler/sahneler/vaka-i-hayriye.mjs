// Vaka-i Hayriye, 15 Haziran 1826. Etmeydanı Kapısı z = 0'da güneye (+Z) bakar: +Z saldıranların geldiği sokak ve küçük açıklık, −Z yeniçeri kışlalarının avlusu.
// Kapıyı ve topları ozel/vaka-i-hayriye.ts oynatır. Meydanın yönü, kışlaların dizilişi ve kapının parçalanışı temsilîdir.
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const f = rastgele(1826), E = '#etmeydani/';
const h = (x, z) => {
  const r = Math.hypot(x, z + 10), yol = yumusak(4.5 - Math.abs(x + 0.6 * Math.sin(z / 9)), 0, 3);
  return 0.16 * (fbm(x / 5, z / 5, 3, 4) - 0.5) * (1 - 0.5 * yol) * yumusak(Math.abs(z + 1.8), 1.5, 4) + 7 * yumusak(r, 110, 420) * (fbm(x / 160, z / 160, 3, 6) - 0.25);
};
/** Ev genişlikleri (m): sırada yan yana dizilir */
const EN = { 'ev7-avlu': 9.2, 'ev7-dar': 4.6, 'ev7-hardal': 7, 'ev7-tas-zemin': 6.5, 'ev7-yamac': 6.5, 'ev7-yoksul': 5.6, 'ahsap-sira-ev': 6, 'ahsap-sira-ev-uc-kat': 6.5 };
const HEPSI = Object.keys(EN), UZAK = ['ev7-avlu', 'ev7-hardal', 'ahsap-sira-ev', 'ahsap-sira-ev-uc-kat', 'ev7-yoksul'];
/** Ev sırası: (x, z) ilk köşe, yön (dx, dz) boyunca; r: cephenin baktığı yön */
const sira = (L, x, z, dx, dz, r, lod) => { const o = []; let s = 0; for (const a of L) { const w = EN[a]; o.push({ m: `4/${a}`, x: x + dx * (s + w / 2), z: z + dz * (s + w / 2), r, dy: -0.12, ...(lod ? { lod } : {}) }); s += w + 0.05; } return o; };
const rasgele = (n) => dizi(n, () => f.sec(HEPSI));
const TOP = [[-1.7, 12.4, 171.5], [3.7, 13.8, -164.5]];
const KANAT = [[1, 0.45, 1.35], [2, 0.45, 4.1], [3, 1.57, 1.2], [4, 1.57, 3.9]];
// Yanan sağ kışla (kisla-b, x 14.05…23.9, z −24.1…−7.1): çatı eğimi ve alevin çıktığı pencerelerin denizlikleri
const CATIB = (x, z) => 12.45 + 0.42 * Math.min(x - 14.05, 23.9 - x, -7.1 - z, z + 24.1);
const PENB = [[17.74, 7.15, -6.95], [20.21, 10.2, -6.95], [15.28, 10.2, -6.95], [22.67, 7.15, -6.95], [13.9, 7.15, -9.23], [13.9, 10.2, -12.06], [13.9, 4.1, -16.31], [13.9, 7.15, -19.15]];
export default {
  id: 'vaka-i-hayriye', ad: 'Vaka-i Hayriye', tarih: '15 Haziran 1826', odak: [0, 0], yaricap: 40, hucre: 420, yakinMenzil: 72, ortaMenzil: 72,
  gok: { hdr: 'yaz', gunes: { az: 243, yuk: 33, guc: 8.8, renk: '#ffd6a0' }, siddet: 0.95, pozlama: 0.6, sis: { renk: '#cbbfa9', uzak: 620, tavan: 130 } },
  zemin: { kare: [-46, -62, 46, 54], adim: 0.9, uzak: 900, buyume: 1.18, h, kat: ['kuru-toprak', 'arnavut', 'ot', 'moloz'], olcek: [3.4, 2.6, 3.2, 2.6],
    agirlik: (x, z) => {
      const n = fbm(x / 6, z / 6, 3, 4), n2 = fbm(x / 2.6, z / 2.6, 2, 9), dis = yumusak(z, 0.3, 1.4);
      const tas = dis * (yumusak(6.5 - Math.abs(x) + 3 * (n - 0.5), 0, 2.2) + yumusak(4 - Math.abs(z - 4.6) + 2 * (n - 0.5), 0, 1.6)) + (1 - dis) * 0.9 * yumusak(2.6 - Math.abs(x) + 2.4 * (n - 0.5), 0, 1.6) * yumusak(z, -42, -30);
      const kenar = yumusak(Math.abs(x), 10.5, 16) * (z > 8 ? 1 : 0.4) + yumusak(1.6 - Math.abs(z + 3.4), 0, 1.2) * yumusak(Math.abs(x), 4, 7);
      return [0.75 + 0.6 * n2, 1.9 * Math.min(1, tas), 0.9 * kenar * yumusak(n, 0.42, 0.6) + (Math.hypot(x, z) > 90 ? 1 : 0), 1.7 * yumusak(3.4 - Math.hypot(x * 0.8, z + 1.2), 0, 2.2) * yumusak(n2, 0.35, 0.55) + 1.6 * yumusak(9 - Math.hypot(x - 16, (z + 35) * 0.8), 0, 5) * yumusak(n2, 0.3, 0.55)];
    } },
  yapilar: () => [
    { m: E + 'kapi', x: 0, y: 0, z: 0, lod: 'yakin' },
    ...[9, 17, 25, 33, 41, 49, 57].flatMap((x) => [x, -x]).map((x) => ({ m: E + 'duvar', x, y: 0, z: -1.3, modul: true })),
    ...[1, -1].flatMap((s) => dizi(9, (i) => ({ m: E + 'duvar', x: s * 61, y: 0, z: -5.3 - i * 8, r: 90, modul: true }))),
    // avlu: iki yanda kışlalar, ortada Orta Cami
    { m: E + 'kisla-a', x: -20.4, y: 0, z: -18.5, r: 90 }, { m: E + 'kisla-b', x: 19.4, y: 0, z: -15.6, r: -90 }, { m: E + 'kisla-yanan', x: 18.6, y: 0, z: -37, r: -90 }, { m: E + 'kisla-b', x: -19.6, y: 0, z: -42.5, r: 90 }, { m: E + 'orta-cami', x: -1.5, y: 0, z: -47 },
    { m: E + 'kisla-c', x: -38.5, y: 0, z: -14, r: 90 }, { m: E + 'kisla-c', x: 37.5, y: 0, z: -14.5, r: -90 }, { m: E + 'kisla-b', x: -39, y: 0, z: -36, r: 90 }, { m: E + 'kisla-a', x: 38, y: 0, z: -40, r: -90 }, { m: E + 'kisla-a', x: -21, y: 0, z: -68, r: 90 }, { m: E + 'kisla-c', x: 20, y: 0, z: -62, r: -90 }, { m: E + 'kisla-a', x: 0, y: 0, z: -78 }, { m: E + 'kisla-b', x: 40, y: 0, z: -66, r: -90 }, { m: E + 'kisla-b', x: -42, y: 0, z: -60, r: 90 },
    { m: E + 'kasap', x: -8.6, y: 0, z: -4.2, r: 180 }, { m: E + 'kasap', x: 8.4, y: 0, z: -4.2, r: 180 }, { m: '0/asma-cardak', x: -10.6, z: -27.5, r: 90 },
    // önündeki açıklık: ahşap evler
    ...sira(['ahsap-sira-ev', 'ahsap-sira-ev-uc-kat', 'ev7-hardal', 'ahsap-sira-ev', 'ev7-tas-zemin'], -22.4, 9, 0, 1, 90), ...sira(['ev7-yamac', 'ahsap-sira-ev', 'ev7-dar', 'ahsap-sira-ev-uc-kat', 'ev7-hardal'], 22.6, 9.4, 0, 1, -90),
    ...sira(['ev7-yoksul', 'ahsap-sira-ev-uc-kat', 'ev7-dar', 'ev7-tas-zemin', 'ev7-yoksul'], -27.6, 13, -1, 0, 180), ...sira(['ev7-tas-zemin', 'ev7-yoksul', 'ahsap-sira-ev', 'ev7-yamac', 'ev7-dar'], 27.8, 13, 1, 0, 180),
    ...sira(['ahsap-sira-ev-uc-kat', 'ev7-hardal', 'ev7-dar'], -3.6, 48, -1, 0, 180), ...sira(['ev7-tas-zemin', 'ahsap-sira-ev', 'ev7-dar'], 3.8, 48, 1, 0, 180),
    ...sira(rasgele(6), -8.4, 54, 0, 1, 90), ...sira(rasgele(6), 8.6, 54, 0, 1, -90),
    { m: '0/cesme-kasapbasi', x: -14.6, z: 9.6, r: 90 },
    // uzak mahalle: çatılar dumanın ardında kaybolur
    ...serp({ alan: [-190, -220, 190, 200], n: 250, ara: 12.5, tohum: 7, uygun: (x, z) => (Math.abs(x) < 66 && z > -96 && z < 98 ? 0 : 0.92) }).map((p) => ({ m: `4/${f.sec(UZAK)}`, x: p.x, z: p.z, r: Math.round(p.u * 4) * 90 + 6, dy: -0.4, lod: 'uzak', modul: true })),
    ...serp({ alan: [-62, 22, 62, 92], n: 40, ara: 10.5, tohum: 9, uygun: (x, z) => (Math.abs(x) < 30 && z < 98 ? 0 : 0.9) }).map((p) => ({ m: `4/${f.sec(UZAK)}`, x: p.x, z: p.z, r: Math.round(p.u * 4) * 90, dy: -0.12, lod: 'uzak', modul: true })),
  ],
  esya: () => [
    { m: E + 'havan', x: 10.4, z: 15.4, r: 184 }, { m: E + 'gulle-yigini', x: -3.9, z: 14.6, r: 20 }, { m: E + 'gulle-yigini', x: 6.2, z: 15.8, r: 60 }, { m: E + 'gulle-yigini', x: 12.2, z: 16.6, r: 5, s: 1.5 },
    { m: '0/el-arabasi', x: 12.8, z: 22.4, r: 205 }, ...[[-4.6, 17.6], [-5.3, 18.1], [7.2, 18.2], [13.6, 18.4], [14.3, 17.9]].map(([x, z]) => ({ m: '0/fici', x, z, r: f() * 360 })), { m: '0/sandik', x: 6.4, z: 18.6, r: 24 }, { m: '0/sandik', x: -5.0, z: 16.8, r: 70 }, { m: '0/el-arabasi', x: -12.6, z: 20.4, r: 130 },
    { m: E + 'sirik', x: 7.0, z: 19.6, dy: -0.1 }, { m: E + 'sirik', x: -9.4, z: 11.8, dy: -0.1 },
    // kapının içi: barikat taşları, ocak kazanları
    { m: E + 'barikat', x: -2.0, z: -3.9, r: 20, s: 0.66 }, { m: E + 'barikat', x: 2.1, z: -4.2, r: 110, s: 0.7 }, { m: '0/fici', x: -7.6, z: 2.0, r: 30, egZ: 90, dy: 0.34 }, { m: '0/sandik', x: 7.4, z: 1.9, r: 50 }, { m: '0/sandik', x: 8.2, z: 1.7, r: 10 }, { m: '0/moloz-yigin', x: -6.4, z: 0.9, r: 80, s: 0.8 }, { m: '0/moloz-dokuntu', x: 5.9, z: 1.2, r: 140 }, { m: '0/moloz-dokuntu', x: 3.2, z: 1.3, r: 40 }, { m: '0/moloz-dokuntu', x: -3.5, z: 1.1, r: 200 }, { m: '0/moloz-dokuntu', x: 0.4, z: -5.8, r: 90 },
    { m: E + 'kazan', x: -1.7, z: -18.4, r: 10 }, { m: E + 'kazan', x: -3.4, z: -19.3, r: 80 }, { m: E + 'kazan', x: -2.6, z: -16.9, r: 40, egX: 104, dy: 0.62 }, { m: E + 'kazan', x: 5.2, z: -20.2, r: 150, egX: 98, dy: 0.62 },
    { m: '0/moloz-yigin', x: 11.6, z: -32, r: 80 }, { m: '0/moloz-yigin', x: 11.9, z: -41, r: 10 }, { m: '0/moloz-dokuntu', x: 9.8, z: -36, r: 10 }, { m: '0/el-arabasi', x: -11.6, z: -12.6, r: 200 }, { m: '0/fici', x: -13.2, z: -9 }, { m: '0/fici', x: -13.4, z: -10.1, r: 80 },
  ],
  agac: () => [
    { m: '0/cinar-olgun', x: -12.6, z: 27.6, r: 40, s: 0.74 }, { m: '0/dut', x: 7.8, z: -27.4, r: 200, s: 0.8 }, { m: '0/dut', x: -11.4, z: -34.6, r: 20, s: 0.95 }, { m: '0/servi-olgun', x: 13.8, z: -52.5, r: 10 }, { m: '0/servi-olgun', x: -14.6, z: -52, r: 70, s: 0.85 }, { m: '0/dut', x: 31, z: -26, r: 90 }, { m: '0/dut', x: -31, z: 4.6, r: 130, s: 0.7 },
    ...serp({ alan: [-180, -200, 180, 180], n: 60, ara: 16, tohum: 5, uygun: (x, z) => (Math.abs(x) < 66 && z > -96 && z < 98 ? 0 : 0.8) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/dut', '0/cinar-olgun']), x: p.x, z: p.z, r: p.a, s: 0.6 + p.u * 0.4, dy: -0.4, lod: 'uzak' })),
  ],
  cim: () => serp({ alan: [-44, -58, 44, 46], n: 3000, ara: 0.4, tohum: 21, uygun: (x, z) => yumusak(fbm(x / 6, z / 6, 3, 4), 0.5, 0.64) * (Math.abs(z + 1.3) < 1.9 && Math.abs(x) > 5 ? 1 : yumusak(Math.abs(x), 9, 14)) * (z > 2 && z < 8 ? 0.15 : 1) }).map((p) => ({ x: p.x, z: p.z, s: 0.5 + p.u * 0.6, t: Math.floor(p.v * 4) })),
  hareketli: [
    ...[-1, 1].flatMap((s) => KANAT.map(([p, cx, cy]) => ({ m: `${E}kanat-${p}`, ad: 'kanat', x: s * (2.24 - cx), y: cy + 0.06, z: -1.04, r: 0 }))),
    ...TOP.map(([x, z, r]) => ({ m: E + 'top', ad: 'top', x, y: 0.02, z, r })), { m: E + 'humbara', ad: 'gulle', x: 0, y: -4, z: 0, gizle: true },
  ],
  aksesuar: {
    sarik: { sekil: 'kavuk', kemik: 'bas', renk: '#d9d0bd', olcek: 0.8, yer: [0, -0.02, 0] }, sarikK: { sekil: 'kavuk', kemik: 'bas', renk: '#a08a62', olcek: 0.78, yer: [0, -0.02, 0] },
    sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#2f5d3c' }, sancakK: { sekil: 'sancak', kemik: 'elSag', renk: '#8c2a22' }, sopa: { sekil: 'sopa', kemik: 'elSag' }, pala: { sekil: 'pala', kemik: 'elSag' }, tufek: { sekil: 'tufek', kemik: 'elSag' }, balta: { sekil: 'balta', kemik: 'elSag' }, tomar: { m: E + 'tomar', kemik: 'elSag', yer: [0, 0.05, 0.05] }, kova: { sekil: 'kova', kemik: 'elSag' }, tas: { sekil: 'taskiri', kemik: 'elSag' },
  },
  kalabalik: () => {
    const AHALI = ['4-tulumbaci', '4-esnaf', '4-kurt-arnavut-tasra'], SARIK = ['sarik', 'sarik', 'sarikK'];
    const kume = (x0, z0, x1, z1, n, ty = 0, tz = -1) => { const o = []; for (let k = 0; k < 900 && o.length < n; k++) { const x = f.ara(x0, x1), z = f.ara(z0, z1); if (o.every((q) => Math.hypot(q[0] - x, q[1] - z) > 0.82)) o.push([x, z, (Math.atan2(ty - x, tz - z) * 180) / Math.PI + f.ara(-14, 14)]); } return o; };
    // Kapı kırılınca içeri akan kollar: ara sokaklardan gelir, avluda kışlaların arkasında gözden kaybolur
    const SOL = [[-52, 5.4], [-14, 5.2], [-6.5, 4.6], [-2.2, 3.0], [-0.95, 0.4], [-1.0, -5.6], [-4.2, -11], [-6.2, -19], [-6.4, -29.4], [-11.6, -32.3], [-30, -32.4]], SAG = [[52, 5.8], [14, 5.6], [6.5, 4.8], [2.3, 3.0], [1.0, 0.4], [1.05, -5.8], [5.4, -12], [10.4, -20.5], [10.6, -25.6], [14.4, -26.2], [32, -26.4]], ORTA = [[1.0, 74], [1.0, 20], [0.7, 8], [0, 3.2], [0, -5.8], [1.4, -16], [3.2, -28], [8.4, -39], [10.8, -50], [10.6, -61], [13.6, -73.4], [34, -74]];
    return [
      { ad: 'hucumSol', kim: AHALI, n: 38, yol: SOL, sira: 2, yay: 0.95, aralik: 1.35, bas: 14.5, dongu: 'sar', hiz: 2.5, yap: 'yuru', klipler: ['dur', 'kos', 'yuru', 'alkis'], aksesuar: SARIK, tohum: 1 },
      { ad: 'hucumSolA', kim: ['4-softa', '4-kurt-arnavut-tasra'], n: 22, yol: SOL, sira: 2, yay: 0.95, aralik: 1.5, bas: -5, dongu: 'sar', hiz: 2.5, yap: 'yuru', klipler: ['dur', 'kos', 'yuru', 'alkis'], aksesuar: ['sopa', 'tufek', 'sancakK', 'sopa', 'tufek'], oran: 0.85, tohum: 2 },
      { ad: 'hucumSag', kim: ['4-softa'], n: 40, yol: SAG, sira: 2, yay: 0.95, aralik: 1.4, bas: 8, dongu: 'sar', hiz: 2.45, yap: 'yuru', klipler: ['dur', 'kos', 'yuru', 'alkis'], aksesuar: ['sopa', 'sopa', 'sancak', 'tufek', 'sopa'], oran: 0.75, tohum: 3 },
      { ad: 'hucumOrta', kim: ['4-tulumbaci', '4-kayikci', '4-tulumbaci'], n: 32, yol: ORTA, sira: 2, yay: 0.95, aralik: 1.5, bas: 18, dongu: 'sar', hiz: 2.3, yap: 'yuru', klipler: ['dur', 'kos', 'yuru', 'alkis'], aksesuar: ['sarik', 'sarik', 'sarikK'], tohum: 4 },
      // Topların başında
      ...TOP.map(([x, z], i) => ({ ad: `topcu${i}`, kim: ['4-kayikci', '4-tulumbaci'], yerler: [[x - 1.5, z + 0.1, 120], [x + 1.55, z + 0.2, 240], [x - 1.25, z + 2.2, 150], [x + 1.3, z + 2.6, 200]], yap: 'dur', klipler: ['dur', 'egil', 'cek', 'alkis', 'tut'], aksesuar: ['sarik'], tohum: 30 + i })),
      ...TOP.map(([x, z], i) => ({ ad: `dolduran${i}`, kim: ['4-softa'], yerler: [[x + (i ? -1.25 : 1.25), z - 1.35, i ? 100 : 250]], yap: 'kurek', klipler: ['kurek', 'dur', 'egil', 'alkis'], aksesuar: ['tomar'], tohum: 33 + i })),
      { ad: 'havanci', kim: ['4-kayikci', '4-tulumbaci'], yerler: [[9.0, 15.9, 100], [11.7, 15.6, 260], [10.6, 17.3, 180]], yap: 'is', klipler: ['is', 'egil', 'dur'], aksesuar: ['sarik', 'sarikK'], tohum: 36 },
      { ad: 'agalar', kim: ['3-soylu-erkek'], yerler: [[-0.75, 16.4, 176]], yap: 'dur', klipler: ['dur', 'alkis', 'nisan'], aksesuar: ['pala'], renk: '#cdb79c', tohum: 37 }, { ad: 'agalar2', kim: ['4-alim'], yerler: [[-1.9, 18.7, 168], [2.9, 18.6, 192]], yap: 'dur', klipler: ['alkis'], tohum: 38 },
      { ad: 'tasiyan', kim: ['4-tulumbaci'], n: 5, yol: [[14.6, 27], [12.6, 20.4], [8.4, 18.6], [6.0, 17.2]], yay: 0.4, dongu: 'gitgel', hiz: 0.95, aksesuar: ['sarik'], tohum: 39 },
      // Bekleşen ahali, medrese öğrencileri, imamlar
      { ad: 'ahaliSol', kim: AHALI, yerler: kume(-13.6, 10.8, -6.2, 18.2, 34), yap: 'dur', klipler: ['alkis', 'dur', 'egil'], aksesuar: SARIK, tohum: 5 }, { ad: 'silahliSol', kim: ['4-softa', '4-kurt-arnavut-tasra'], yerler: kume(-13.0, 8.0, -5.2, 10.6, 9), yap: 'dur', klipler: ['alkis', 'egil'], aksesuar: ['tufek', 'sancakK', 'sopa', 'tufek'], tohum: 6 },
      { ad: 'softaSag', kim: ['4-softa', '4-softa', '4-softa', '4-alim'], yerler: kume(6.8, 8.6, 14.8, 13.2, 24), yap: 'dur', klipler: ['alkis', 'dur', 'egil'], aksesuar: ['sopa', 'sopa', 'sancak', 'tufek'], oran: 0.55, tohum: 7 },
      { ad: 'dua', kim: ['4-alim', '4-softa'], yerler: kume(14.2, 19.4, 17.4, 23.6, 6, 0, 0), yap: 'dua', tohum: 8 }, { ad: 'arka', kim: AHALI, yerler: [...kume(-15.8, 24, -5, 40, 14), ...kume(5.4, 26, 16, 41, 12)], yap: 'dur', klipler: ['alkis'], aksesuar: SARIK, tohum: 9 }, { ad: 'arkaSancak', kim: ['4-softa'], yerler: [[-7.6, 23.4, 170], [-10.4, 25.2, 165], [6.4, 23.8, 190], [9.6, 27.4, 192]], yap: 'dur', aksesuar: ['sancak', 'sancakK'], tohum: 10 },
      { ad: 'saka', kim: ['4-esnaf'], yerler: [[-13.2, 8.4, 290], [-12.9, 10.6, 250]], yap: 'is', aksesuar: ['sarik'], tohum: 11 },
      // Kapı açıldıktan sonra avluda
      { ad: 'avlu', kim: ['4-softa', '4-kurt-arnavut-tasra'], n: 16, alan: [-12, -36, 11, -9], yap: 'yuru', hiz: 1.25, aksesuar: ['sopa', 'sancakK', 'tufek'], oran: 0.6, gizle: true, tohum: 12 }, { ad: 'avluDuran', kim: AHALI, yerler: [[-0.5, -19.9, 300], [-4.8, -18.0, 100], [-3.6, -15.6, 160], [4.0, -21.4, 60], [6.4, -21.2, 300], [-6.6, -9.4, 30], [6.8, -9.6, 330], [8.8, -32.6, 60], [9.9, -29.6, 90]], yap: 'is', klipler: ['dur'], aksesuar: SARIK, gizle: true, tohum: 13 },
    ];
  },
  hava: [
    // Yanan kışlalar: ateş ve kalın duman
    { tur: 'duman', ad: 'yangin', yerler: [[18.6, 13.6, -11.6], [19.4, 13.8, -18.4], [18.4, 7, -33], [18, 6, -40]], n: 40, boyut: [2.4, 16], omur: 15, hiz: 3.1, yogun: 0.82, koz: 0.3, renk: '#2b2827', ruzgar: [-1.5, 0, 0.55] },
    { tur: 'duman', yerler: [...PENB.map(([x, y, z]) => [x, y + 1.9, z]), [14, 8.6, -34]], n: 26, boyut: [0.5, 3.4], omur: 4.2, hiz: 2.4, yogun: 0.62, koz: 0.25, renk: '#231f1d', ruzgar: [-0.7, 0, 0.3] },
    { tur: 'duman', yerler: [[36, 10, -44], [-38, 11, -36], [2, 11, -80]], n: 20, boyut: [3, 18], omur: 20, hiz: 3.0, yogun: 0.55, koz: 0.2, renk: '#57504a', ruzgar: [-1.3, 0, 0.5] },
    { tur: 'ates', yerler: [...[[16.4, -9.2], [18.2, -10.4], [20.2, -9.6], [17.0, -13], [19.2, -14.6], [21.0, -13.2], [16.6, -17.4], [18.8, -19.2], [20.6, -17.8]].map(([x, z]) => [x, CATIB(x, z) - 0.35, z]), [18.4, 4.2, -29.4], [19.6, 6.2, -33.2], [17.4, 4.6, -37.6], [19.6, 6.0, -42.2], [16.2, 6.2, -45]], boy: 3.1, parlak: 2.6, renk: '#ff7a22' },
    { tur: 'ates', yerler: PENB, boy: 1.9, parlak: 2.6, renk: '#ff7a22' },
    { tur: 'ates', ad: 'yangin2', yerler: [...[[-16.8, -14.6], [-17.6, -17.4], [-16.6, -20.4], [-18.6, -22.4]].map(([x, z]) => [x, 9.05 + 0.42 * (-14.55 - x), z]), [-14.4, 7.1, -14.22], [-14.4, 4.05, -17.65], [-14.4, 7.1, -21.07]], boy: 2.5, parlak: 2.6, renk: '#ff7a22', gizle: true },
    { tur: 'duman', ad: 'yangin2', yerler: [[-17, 10.8, -16], [-17.2, 11, -21]], n: 26, boyut: [1.6, 12], omur: 13, hiz: 2.9, yogun: 0.76, koz: 0.3, renk: '#2b2827', ruzgar: [-1.3, 0, 0.5], gizle: true },
    { tur: 'duman', ad: 'avlu-duman', yerler: [[4, 0.3, -11], [-4, 0.3, -14], [8, 0.4, -24]], n: 9, boyut: [1.6, 7], omur: 12, hiz: 0.5, yogun: 0.24, renk: '#8b8078', ruzgar: [-0.7, 0, 0.35] },
    // Namlu alevi (betik açıp kapar); barut dumanı ve kapının tozu ozel/vaka-i-hayriye.ts'te
    ...TOP.map(([x, z, r]) => { const a = (r * Math.PI) / 180; return { tur: 'ates', ad: 'alev', yerler: [[x + Math.sin(a) * 1.5, 0.75, z + Math.cos(a) * 1.5]], boy: 1.25, parlak: 11, gizle: true }; }),
    { tur: 'bayrak', yerler: [[7.0, 4.35, 19.6]], boyut: [2.3, 1.4], renkler: ['#2c5a3a', '#c9a24a'], desen: 'duz', aci: 200 }, { tur: 'bayrak', yerler: [[-9.4, 4.35, 11.8]], boyut: [2.1, 1.25], renkler: ['#8a241e', '#d9c9a0'], desen: 'duz', aci: 205 },
    { tur: 'toz', kutu: [-17, 0, -30, 17, 7, 30], n: 130 }, { tur: 'kus', yer: [-30, 34, -30], r: 46, n: 14 },
  ],
  bilgi: [
    { baslik: 'Etmeydanı Kapısı', metin: 'Yeni Odalar denen kışlalara birkaç kapıdan girilirdi; başlıcası, 1721’de kâgir olarak yenilenen Etmeydanı Kapısı’ydı. Kapıdan bugüne bir şey kalmadı: biçimi ve kitabesi dönemin kapılarına bakılarak yapıldı.', yer: [0, 5.2, 0.6], duzey: 'temsili', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Etmeydanı”', url: 'https://islamansiklopedisi.org.tr/etmeydani' }], menzil: 24 },
    { baslik: 'Kapıyı açan top', metin: 'Yeniçeriler meydanın girişlerini kapatmıştı. Kışlaları Topçubaşı Numan Ağa ile Yüzbaşı Kara Cehennem İbrahim Ağa’nın topları dövdü. Kapının burada görülen parçalanışı temsilîdir.', yer: [-1.7, 1.7, 12.6], duzey: 'tahmin', kaynak: [{ ad: 'K. Beydilli, “Vak‘a-i Hayriyye”, TDV İslâm Ansiklopedisi', url: 'https://islamansiklopedisi.org.tr/vaka-i-hayriyye' }, { ad: 'W. A. Duckett, La Turquie pittoresque, 1855', url: 'https://doi.org/10.3931/e-rara-28540' }], menzil: 16 },
    { baslik: 'Kimler geldi', metin: 'Padişahın yanında topçular, humbaracılar, lağımcılar vardı; onlara medrese öğrencileri ve imamların topladığı mahalle halkı katıldı. Sancak-ı Şerif buraya getirilmedi, Sultanahmet Camii’nde kaldı: gördüğünüz sancaklar temsilîdir.', yer: [10.6, 2.6, 11], duzey: 'belgeli', kaynak: [{ ad: 'K. Beydilli, “Vak‘a-i Hayriyye”, TDV İslâm Ansiklopedisi', url: 'https://islamansiklopedisi.org.tr/vaka-i-hayriyye' }], menzil: 15 },
    { baslik: 'Ahşap odalar', metin: 'Yeniçeri ortalarının odaları taş temel üstünde iki, üç, dört katlı ahşap yapılardı ve aralarından dar sokaklar geçerdi. Bu yüzden top ateşiyle tutuşan yangın bir akşamda hepsini sardı.', yer: [-14.4, 3.2, -13.4], duzey: 'belgeli', kaynak: [{ ad: 'M. M. Sunar, “İstanbul’da Yeniçeri Mekânları: Eski ve Yeni Odalar”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/416-janissary-sites-in-istanbul-old-and-new-chambers' }], menzil: 18 },
    { baslik: 'Kaldırılan kazanlar', metin: 'Her ortanın yemeği büyük bir kazanda pişerdi. Kazanların Etmeydanı’na taşınması başkaldırı demekti; Haziran 1826’da da olay böyle başladı.', yer: [-2.6, 1.5, -18.2], duzey: 'belgeli', kaynak: [{ ad: 'K. Beydilli, “Vak‘a-i Hayriyye”, TDV İslâm Ansiklopedisi', url: 'https://islamansiklopedisi.org.tr/vaka-i-hayriyye' }], menzil: 14 },
    { baslik: 'Orta Cami', metin: 'Kışlaların ortasındaki sekiz köşeli cami ocağın toplanma yeriydi. Yangından ve yıkımdan sonra meydanın adı da silindi: Etmeydanı’na Ahmediye Meydanı dendi.', yer: [-1.5, 4.4, -37.6], duzey: 'tahmin', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Orta Cami”' }, { ad: 'K. Beydilli, “Vak‘a-i Hayriyye”' }], menzil: 20 },
  ],
  gez: { baslangic: [-4.6, 21.5, 168], alan: [-17, -37, 17, 44], adim: 0.25 },
  pisir: { zeminYogun: 0.8 },
  cekim: { 'vaka-i-hayriye': { yol: [{ p: [-26, 17, 50], b: [2, 4, -8], a: 40 }, { p: [-4.6, 2.05, 21.4], b: [0.4, 3.9, 0], a: 42 }, { p: [-2.4, 2.2, 18.8], b: [0.8, 4.0, -4], a: 43 }, { p: [0.9, 4.4, 14.8], b: [1.4, 4.4, -12], a: 45 }], sure: 34, gelis: 5, dar: [{ p: [-8, 8, 40], b: [1, 4, 0], a: 50 }, { p: [-3.4, 2.6, 24], b: [0.6, 4.4, 0], a: 52 }, { p: [0.4, 4.2, 18], b: [1, 5, -10], a: 54 }], olay: 0 } },
  ses: { ruzgar: 0.25, kalabalik: 0.75, tezahurat: 0.35, ates: 0.55, kus: 0.1 },
  belge: { ozet: 'Kışlaların topa tutulup yakıldığı, saldırıya halkın ve medrese öğrencilerinin katıldığı belgelidir. Yapıların hiçbiri ayakta olmadığı için kapı, duvar ve odalar yazılı tariflere göre temsilî kuruldu.', duzey: 'tahmin', kaynaklar: [{ ad: 'K. Beydilli, “Vak‘a-i Hayriyye”, TDV İslâm Ansiklopedisi 42', url: 'https://islamansiklopedisi.org.tr/vaka-i-hayriyye' }, { ad: 'F. Yeşil, “Vak’a-i Hayriye”, TÜBİTAK Ansiklopedi', url: 'https://ansiklopedi.tubitak.gov.tr/ansiklopedi/vaka_i_hayriye' }, { ad: 'M. M. Sunar, “Eski ve Yeni Odalar”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/416-janissary-sites-in-istanbul-old-and-new-chambers' }], temsili: ['Kapının biçimi, yönü ve parçalanışı', 'Kışlaların dizilişi ve cepheleri', 'Çevredeki evler (19. yüzyıl sonu modelleri)', 'Kişilerin giysileri', 'Sancaklar'] },
  ozel: 'vaka-i-hayriye',
};
