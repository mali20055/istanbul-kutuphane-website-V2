// Yerebatan Sarnıcı, ~541. X doğu, −Z kuzey. 28 × 12 göz, 4,9 m aralık. Zemin 0, su 0,8 m; gezinti tahta iskelede (1,15 m).
import { rastgele, dizi } from '../ortak.mjs';
const A = 4.9, NX = 28, NZ = 12, SU = 0.32, K = 1.16, f = rastgele(5);
const X = (i) => (i - (NX - 1) / 2) * A, Z = (j) => (j - (NZ - 1) / 2) * A;
const gx = X(NX - 1) + A / 2, gz = Z(NZ - 1) + A / 2; // iç duvar yüzleri
const KUYU = [[9, 6], [17, 4], [21, 8], [4, 3]]; // (i, j) gözünün doğu-güneyindeki tepe boşluğu
const kuyu = (i, j) => { for (const [a, b] of KUYU) { if (i === a && j === b) return 270; if (i === a + 1 && j === b) return 180; if (i === a + 1 && j === b + 1) return 90; if (i === a && j === b + 1) return 0; } return null; };
const iske = []; // iskele hücreleri: sütun sıraları arasından geçen yol [x, z, r]
for (let i = 0; i < 17; i++) iske.push([X(6) + A / 2 + i * A, 0, 0]);
for (let j = 1; j <= 3; j++) iske.push([X(6) + A / 2, -j * A, 90], [X(18) + A / 2, j * A, 90]);
for (let i = 1; i < 6; i++) iske.push([X(6) + A / 2 - i * A, -3 * A, 0]);
// Kandiller: sütunun iskeleye bakan yüzünde, 0,95 m önde. [sütun i, j, yön (0 = +Z'ye bakar)]
const KANDIL = [...dizi(18, (n) => (n % 2 ? [n + 6, 5, 0] : [n + 6, 6, 180])), [9, 3, 90], [13, 8, 180], [16, 3, 0], [20, 9, -90], [23, 4, 0], [11, 9, 0], [6, 4, -90], [6, 2, -90], [3, 2, 0], [1, 2, 180], [2, 2, 180], [19, 7, -90], [19, 9, -90]];
const kol = KANDIL.map(([i, j, r]) => ({ x: X(i) + Math.sin((r * Math.PI) / 180) * 0.95, z: Z(j) + Math.cos((r * Math.PI) / 180) * 0.95, r }));
const kandil = kol.map((k) => [k.x, 3.1, k.z]);
export default {
  id: 'yerebatan', ad: 'Yerebatan Sarnıcı', tarih: 'MS 541 dolayları', odak: [-6, 0], yaricap: 34, yakinMenzil: 46, ortaMenzil: 70,
  gok: { hdr: 'gunduz', gunes: { az: 200, yuk: 74, guc: 14, renk: '#fff0d8' }, siddet: 0.6, pozlama: 1.9, ic: true, titresim: 0.05, sis: { renk: '#1a1410', uzak: 130 } },
  zemin: null,
  deniz: { y: SU, dalga: 0.012, tur: 'sarnic', yansima: true, kopuk: 0, boyut: 90, taban: 0, damla: 0.6, ayna: 2.2, sutun: [X(0), Z(0), A, A, 0.36] },
  yapilar: () => [
    ...dizi(NX * NZ, (n) => { const i = n % NX, j = Math.floor(n / NX), q = kuyu(i, j), med = (i === 1 && j === 1) || (i === 2 && j === 1); return { m: q != null ? '#yerebatan/goz-kuyu' : med ? '#yerebatan/goz-medusa' : `#yerebatan/goz-${(i * 7 + j * 5) % 9 < 3 ? 'a' : (i * 3 + j) % 5 ? 'b' : 'c'}`, x: X(i), y: 0, z: Z(j), r: q ?? 0, modul: false, ...(i < 5 && j < 4 ? { lod: 'yakin' } : {}) }; }),
    ...dizi(NX * NZ, (n) => ({ m: '#yerebatan/doseme', x: X(n % NX), y: 0, z: Z(Math.floor(n / NX)), modul: false, lod: 'uzak' })),
    ...dizi(NX, (i) => [{ m: '#yerebatan/duvar', x: X(i), y: 0, z: -gz, r: 0, modul: false }, { m: '#yerebatan/duvar', x: X(i), y: 0, z: gz, r: 180, modul: false }]).flat(),
    ...dizi(NZ, (j) => [{ m: '#yerebatan/duvar', x: -gx, y: 0, z: Z(j), r: 90, modul: false }, { m: '#yerebatan/duvar', x: gx, y: 0, z: Z(j), r: -90, modul: false }]).flat(),
    ...KUYU.map(([i, j]) => ({ m: '#yerebatan/kuyu-agzi', x: X(i) + A / 2, y: 0, z: Z(j) + A / 2, modul: false })),
    ...iske.map(([x, z, r]) => ({ m: '#yerebatan/iskele', x, y: K, z, r, modul: false, lod: 'yakin' })),
    { m: '0/medusa-basi', x: X(1), y: 0.02, z: Z(1), r: 0, s: 0.95, modul: false, lod: 'yakin' }, { m: '0/medusa-basi', x: X(2), y: 0.02, z: Z(1), r: 0, s: 0.95, modul: false, lod: 'yakin' },
  ],
  esya: () => kol.map((k) => ({ m: '#yerebatan/kandil', x: k.x, y: 3.1, z: k.z, r: k.r, golgesiz: true })),
  hareketli: [{ m: '1/kayik-sandal', ad: 'sandal', x: X(12), y: SU, z: Z(3) + A / 2, yuz: 0.3, yol: [[X(10), Z(3) + A / 2, SU], [X(22), Z(3) + A / 2, SU]], hiz: 0.35, dongu: 'gitgel' }],
  aksesuar: { kova: { sekil: 'kova', kemik: 'elSag' }, mesale: { sekil: 'mesale', kemik: 'elSag' }, mala: { sekil: 'mala', kemik: 'elSag' }, sepet: { sekil: 'sepet', kemik: 'elSol' } },
  kalabalik: () => [
    { ad: 'isciler', kim: ['@2-insaat-iscisi', '@2-harc-tasiyan', '@2-sucu'], n: 14, yol: [[X(7), 0.35, K], [X(22) + 2, 0.35, K]], sira: 1, yay: 0.25, aralik: 5.2, dongu: 'gitgel', hiz: 0.85, aksesuar: ['sepet', 'kova', 'mesale'], oran: 0.6 },
    { ad: 'mimar', kim: ['@2-memur', '@2-muhasebeci'], yerler: [[X(15) + 1.2, -0.5, 200, K], [X(15) + 2.3, -0.42, 160, K]], yap: 'dur' },
    { ad: 'sivaci', kim: ['@2-insaat-iscisi', '@2-zanaatkar-dukkanci'], yerler: [[X(18) + A / 2 + 0.4, 2 * A, 90, K], [X(6) + A / 2 - 0.3, -2 * A, 90, K], [X(3), -3 * A - 0.3, 180, K]], yap: 'is', aksesuar: ['mala'] },
  ],
  isikler: [...kandil.map(([x, y, z]) => ({ yer: [x, y + 0.1, z], guc: 95, renk: '#ffb67c', r: 0.12 })), ...KUYU.map(([i, j]) => ({ yer: [X(i) + A / 2, 10.4, Z(j) + A / 2], guc: 340, renk: '#cfe0ff', r: 0.5 }))],
  hava: [
    { tur: 'ates', yerler: kandil.map(([x, y, z]) => [x, y - 0.01, z]), boy: 0.13 }, { tur: 'halka', yerler: kandil.map(([x, y, z]) => [x, y + 0.1, z]), boy: 0.7, renk: '#ffab5c', parlak: 0.22 },
    { tur: 'isin', yerler: KUYU.map(([i, j]) => [X(i) + A / 2, 10.6, Z(j) + A / 2]), yon: [0.12, -1, 0.16], boyut: [1.3, 1.9], uzun: 10, renk: '#e8efff', parlak: 0.1 },
    { tur: 'toz', kutu: [-30, 1, -14, 30, 8, 14], n: 500, renk: '#ffdcb0' },
  ],
  bilgi: [
    { baslik: '336 sütun', metin: 'Sarnıcın tonozlarını on iki sırada 336 mermer sütun taşır. Sütunlar ve başlıklar birbirinin eşi değildir; çoğunun daha eski yapılardan toplandığı düşünülür.', yer: [X(12), 4.4, Z(5)], duzey: 'belgeli', kaynak: [{ ad: 'The Byzantine Legacy, Basilica Cistern', url: 'https://www.thebyzantinelegacy.com/basilica-cistern' }] },
    { baslik: 'Medusa başları', metin: 'Kuzeybatı köşesindeki iki sütun, biri yan biri ters konmuş Medusa başlarına oturur. Neden böyle konduğu bilinmez; başların nereden getirildiği de yazılı değildir.', yer: [X(2) - 1, 1.9, Z(1) + 0.9], duzey: 'belgeli', kaynak: [{ ad: 'The Byzantine Legacy, Basilica Cistern', url: 'https://www.thebyzantinelegacy.com/basilica-cistern' }], menzil: 16 },
  ],
  gez: { baslangic: [X(8) + 1.3, 0, 90, K], alan: [X(1) + 0.07, Z(1) + 0.07, X(24), Z(10)], adim: 0.2, tavan: 4.5 },
  pisir: { boy: 3072, ornek: 12 },
  cekim: {
    sarnic: { yol: [{ p: [X(6), 5.2, 1.4], b: [X(20), 3.6, -1], a: 50 }, { p: [X(8) - 1.4, 2.95, -0.5], b: [X(20), 3.9, -0.6], a: 50 }, { p: [X(13), 2.75, 0.5], b: [X(26), 3.8, -1.6], a: 52 }], sure: 40 },
  },
  ses: { damla: 0.7, yanki: 0.8, cekic: 0.12, kurek: 0.12 },
  belge: { ozet: 'Ölçüler, sütun sayısı ve sıra düzeni bugün ayakta olan yapıdan alındı. Yapım günlerinin iskelesi, kandilleri ve işçileri temsilîdir.', duzey: 'belgeli', kaynaklar: [{ ad: 'Prokopios, Yapılar 1.11' }, { ad: 'The Byzantine Legacy, Basilica Cistern', url: 'https://www.thebyzantinelegacy.com/basilica-cistern' }], temsili: ['Tahta iskele, kandiller ve sandal', 'İşçiler', 'Kuyu ağızlarının yeri'] },
};
