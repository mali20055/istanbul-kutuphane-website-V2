// Aforoz fermanı, 16 Temmuz 1054, Ayasofya. X yapının güneyi, −Z apsis (gerçekte ~123°). Kubbe 562 sonrası yükseklikte, apsiste Meryem mozaiği (867).
// Güneş: 16 Temmuz (bugünkü takvimle 22 Temmuz), sabah ~9: gerçek yön ~100°, yükseklik ~46° → sahnede az −23.
// Olay (ozel/aforoz-1054.ts): elçiler içeri girer, belgeyi sunağa bırakır, çıkar; bir altdiyakon peşlerinden koşar.
import { rastgele, dizi } from '../ortak.mjs';
import { ayasofya, EX, EZ, GALERI, BEMA, SUNAK_Z } from './ortak-ayasofya.mjs';
const d2 = Math.PI / 180, AZ = -23, YUK = 46, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const HALKA = [...dizi(16, (i) => [11.6 * Math.cos(((i + 0.5) / 16) * 2 * Math.PI), 5.6, 11.6 * Math.sin(((i + 0.5) / 16) * 2 * Math.PI)]), ...dizi(8, (i) => [6.6 * Math.cos((i / 8) * 2 * Math.PI), 6.7, 6.6 * Math.sin((i / 8) * 2 * Math.PI) + 0.6])];
const NEF = [-8.8, -4.4, 0, 4.4, 8.8].flatMap((z) => [[17.6, 6.4, z], [-17.6, 6.4, z]]), GAL = [-9.4, -3.1, 3.1, 9.4].flatMap((z) => [[18.6, 17.0, z], [-18.6, 17.0, z]]);
const EKS = [[EX, -EZ], [-EX, -EZ], [EX, EZ], [-EX, EZ]].map(([x, z]) => [x, 6.6, z]);
const kandil = [...HALKA, ...NEF, ...GAL, ...EKS];
// Halk: elçilerin yolu (x 1–5, z −12…40) açık kalır; doğuda templon önüne kadar sokulmuşlar
const yan = (n, x0, x1, z0, z1, tohum, yasak = () => false) => { const r = rastgele(tohum), L = []; for (let k = 0; k < 5000 && L.length < n; k++) { const x = r.ara(x0, x1), z = r.ara(z0, z1); if (yasak(x, z) || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.95)) continue; L.push([x, z, bak(x, z, 1.5, z > -6 ? z - 9 : -19) + r.ara(-24, 24)]); } return L; };
const parca = (L, k, i) => L.filter((_, n) => n % k === i);
const eksIc = (x, z) => Math.hypot(Math.abs(x) - EX, Math.abs(z) - EZ) > 5.4 && Math.abs(x) > 12.4; // eksedra dışına, duvara taşmasın
const SAG = [...yan(26, 6.0, 13.6, -20, -4, 7, eksIc), ...yan(26, 6.4, 14.2, -4, 20, 8)], SOL = [...yan(15, -13.6, -7.6, -19.5, -9, 9, eksIc), ...yan(28, -14.2, -4.6, 1, 22, 10)];
const galeri = (tohum) => { const r = rastgele(tohum), L = []; for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const z0 = -11 + 3.143 * i; for (const dz of [1.0, 2.05]) if (r() < 0.62) L.push([s * 16.75, z0 + dz + r.ara(-0.15, 0.15), s > 0 ? -115 + r.ara(-22, 22) : 115 + r.ara(-22, 22), GALERI]); } return L; };
const GK = galeri(6);
export default {
  id: 'aforoz-1054', ad: 'Aforoz fermanı', tarih: '16 Temmuz 1054', odak: [0, -24], yaricap: 18, yakinMenzil: 200, ortaMenzil: 300,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 34, renk: '#ffeacb' }, siddet: 2.6, pozlama: 1.55, ic: true, titresim: 0.03, sis: { renk: '#3a2c1a', uzak: 260 } },
  zemin: null,
  yapilar: () => ayasofya({ kubbe: 562, apsis: 'meryem' }),
  esya: () => [
    ...HALKA.map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil-562', x, y, z, golgesiz: true })), ...[...NEF, ...GAL, ...EKS].map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil-kisa', x, y, z, golgesiz: true })),
    ...[[-2.8, -27.4], [-2.6, -32.6], [-3.4, -12.4], [4.9, -13.4]].map(([x, z]) => ({ m: '#ayasofya-ic/samdan', x, y: z < -20 ? BEMA : 0, z })),
    { m: '#ayasofya-ic/kursu', x: 0, y: 2.6, z: -6.6, r: 0 },
  ],
  aksesuar: { mum: { sekil: 'mum', kemik: 'elSag' }, hac: { sekil: 'hac', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' }, ferman: { sekil: 'ferman', kemik: 'elSag' } },
  kalabalik: () => [
    { ad: 'elci', kim: ['3-kesis-rahibe'], yerler: [[0.0, -24.0, 180, BEMA]], yap: 'yuru', aksesuar: ['ferman'], klipler: ['dur', 'yuru', 'egil', 'tut', 'alkis'] },
    { ad: 'elci-2', kim: ['3-papaz'], yerler: [[1.0, -23.0, 180, BEMA]], yap: 'yuru', klipler: ['dur', 'yuru'], renk: '#c47f90' },
    { ad: 'elci-3', kim: ['3-galata-tuccari'], yerler: [[-0.9, -22.6, 180, BEMA]], yap: 'yuru', klipler: ['dur', 'yuru'], renk: '#a08e92' },
    { ad: 'altdiyakon', kim: ['3-rahip'], yerler: [[-2.9, -28.2, 60, BEMA]], yap: 'dur', aksesuar: ['ferman'], klipler: ['dur', 'yuru', 'kos', 'tut', 'egil', 'is'] },
    { ad: 'ruhban', kim: ['3-papaz'], yerler: [[-2.7, -30.9, 78, BEMA], [-2.6, -29.5, 100, BEMA], [-4.2, -28.2, 110, BEMA], [-4.6, -26.4, 125, BEMA], [-4.4, -24.4, 130, BEMA]], yap: 'dua', klipler: ['dur', 'dua'] },
    { ad: 'ruhban-2', kim: ['3-papaz', '2-din-adami'], yerler: [[-2.7, -20.4, 60], [-3.4, -18.6, 78], [-2.6, -16.8, 82], [2.8, -19.6, -70], [2.7, -17.4, -80]], yap: 'dur', aksesuar: ['mum'], oran: 0.6, renk: '#fff2dc', tohum: 4 },
    { ad: 'halk-g', kim: ['3-zanaatkar-dukkanci', '3-galata-tuccari', '3-yolcu'], yerler: parca(SAG, 3, 0), yap: 'dur' },
    { ad: 'halk-g2', kim: ['3-mum-tasiyan', '3-soylu-erkek', '3-halk-kadin'], yerler: parca(SAG, 3, 1), yap: 'dur' },
    { ad: 'halk-g3', kim: ['3-soylu-kadin', '!3-kisi-kaftan', '3-denizci-hamal'], yerler: parca(SAG, 3, 2), yap: 'dua', renk: '#c4d4e4' },
    { ad: 'halk-k', kim: ['3-galata-tuccari', '3-halk-kadin', '!3-kisi-kaftan'], yerler: parca(SOL, 3, 0), yap: 'dur', renk: '#e4d8c8' },
    { ad: 'halk-k2', kim: ['3-soylu-erkek', '3-zanaatkar-dukkanci', '!3-kisi-kadin'], yerler: parca(SOL, 3, 1), yap: 'dua', renk: '#cfe0c8' },
    { ad: 'halk-k3', kim: ['3-denizci-hamal', '3-soylu-kadin', '3-mum-tasiyan'], yerler: parca(SOL, 3, 2), yap: 'dur' },
    { ad: 'galeri', kim: ['3-halk-kadin', '3-soylu-kadin', '!3-kisi-kadin', '!3-kisi-kadin-koyu'], yerler: GK, yap: 'dur' },
  ],
  isikler: [
    ...HALKA.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 90, renk: '#ffcf9c', r: 0.5 })), ...[...NEF, ...EKS].map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 70, renk: '#ffcf9c', r: 0.4 })), ...GAL.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 60, renk: '#ffcf9c', r: 0.4 })),
    ...[[3.5, 6.4, -36], [0, 9, -25], [0, 33, -21], [0, 33, 21], [9, 10, 12], [-9, 10, 12], [0, 11, -14]].map((yer) => ({ yer, guc: 480, renk: '#f2f1ee', r: 2.5 })),
  ],
  hava: [
    { tur: 'ates', yerler: HALKA.flatMap(([x, y, z]) => [0, 1, 2, 3].map((k) => [x + 0.54 * Math.cos(k * 1.571), y + 0.01, z + 0.54 * Math.sin(k * 1.571)])), boy: 0.09 }, { tur: 'halka', yerler: kandil, boy: 1.5, renk: '#ffb060', parlak: 0.12 },
    { tur: 'isin', yerler: dizi(13, (i) => { const a = (90 - AZ - 58.5 + 9 * i) * d2; return [15.4 * Math.cos(a), 42.2, -15.4 * Math.sin(a)]; }), yon: GUN, boyut: [1.4, 2.7], uzun: 52, renk: '#ffe8c0', parlak: 0.28 },
    { tur: 'isin', yerler: [-41.8, 0, 41.8].flatMap((a) => [[6.3 * Math.sin(a * d2), 7.8, -38.3 - 6.3 * Math.cos(a * d2)], [6.3 * Math.sin(a * d2), 17.2, -38.3 - 6.3 * Math.cos(a * d2)]]), yon: GUN, boyut: [2.1, 4.6], uzun: 22, renk: '#ffe8c0', parlak: 0.2 },
    { tur: 'toz', kutu: [-14, 0.5, -34, 14, 20, 16], n: 900, renk: '#ffdca0' },
    { tur: 'duman', yerler: [[0.3, 1.6, SUNAK_Z - 2.2]], n: 16, boyut: [0.2, 2.0], omur: 9, hiz: 0.45, yogun: 0.2, koz: 0, renk: '#d8d0c0', ruzgar: [0.05, 0, 0.1] },
  ],
  bilgi: [
    { baslik: 'Belgede ne yazıyordu?', metin: 'Aforoz Patrik Mihail Kerularios’u, Ohri başpiskoposu Leon’u ve onlardan yana olanları hedef alıyordu. Aynı belge imparatoru ve şehrin halkını över; bütün doğu kiliselerini aforoz etmez.', yer: [1.6, 1.9, -21.2], duzey: 'belgeli', kaynak: [{ ad: 'R. Mayne, East and West in 1054, Cambridge Historical Journal 11/2, 1954' }, { ad: 'B. Whalen, Rethinking the Schism of 1054, Traditio 62, 2007' }], menzil: 14 },
    { baslik: 'Üç elçi', metin: 'Humbert’in yanında Lorraine’li Friedrich ile Amalfi başpiskoposu Petrus vardı. Friedrich üç yıl sonra IX. Stephanus adıyla papa seçildi.', yer: [4.7, 2.0, -9.2], duzey: 'belgeli', kaynak: [{ ad: 'R. Mayne, East and West in 1054, Cambridge Historical Journal 11/2, 1954' }], menzil: 13 },
    { baslik: 'Apsisteki Meryem', metin: 'Altın zeminde, kucağında çocuk İsa’yla oturan Meryem mozaiği, tasvir yasağının sona ermesinden sonra yapıldı. Patrik Photios onu 29 Mart 867’deki vaazıyla tanıttı; bugün de yerindedir.', yer: [-2.4, 3.4, -14.0], duzey: 'belgeli', kaynak: [{ ad: 'C. Mango, The Homilies of Photius, 1958, XVII. vaaz' }], menzil: 14 },
    { baslik: 'İkinci kubbe', metin: '558’de çöken ilk kubbenin yerine altı metre kadar yüksek olan bu kubbe yapıldı. 989 depreminde batı yanı yıkıldı; onarımı Ermeni mimar Trdat yönetti.', yer: [-6.2, 3.2, 6.6], duzey: 'belgeli', kaynak: [{ ad: 'R. J. Mainstone, Hagia Sophia, 1988' }], menzil: 14 },
  ],
  gez: { baslangic: [3.2, -12.0, 192, 0], alan: [-15.4, -29.6, 15.4, 37.6], adim: 0.25, tavan: 3.4 },
  pisir: { boy: 3072, ornek: 14 },
  ozel: 'aforoz-1054',
  // Kamera sunağın arkasında, siboryumun altında durur: belge önüne konur, elçiler nefe doğru uzaklaşır
  cekim: { aforoz: { yol: [{ p: [0.62, 2.12, -32.5], b: [1.3, 1.62, -26.2], a: 40 }, { p: [0.55, 2.1, -32.4], b: [0.75, 1.6, -24.5], a: 33 }, { p: [0.5, 2.05, -32.3], b: [1.0, 1.42, -17.8], a: 19 }, { p: [0.45, 2.2, -32.3], b: [1.6, 5.0, -18], a: 52 }], sure: 40, gelis: 6, dar: [{ p: [0.62, 2.12, -32.5], b: [0.1, 1.5, -26.2], a: 46 }, { p: [0.55, 2.1, -32.4], b: [-0.1, 1.5, -24.5], a: 42 }, { p: [0.5, 2.05, -32.3], b: [0, 1.35, -17.8], a: 24 }, { p: [0.45, 2.2, -32.3], b: [0.3, 4.6, -18], a: 58 }] } },
  ses: { ilahi: 0.5, yanki: 0.8, kalabalik: 0.4 },
  belge: { ozet: 'Yapının ölçüleri bugün ayakta olan binadan alındı. Elçilerin belgeyi sunağa bırakıp çıktığı, arkalarından gidildiği iki tarafın yazdıklarından bilinir.', duzey: 'belgeli', kaynaklar: [{ ad: 'R. Mayne, East and West in 1054, Cambridge Historical Journal 11/2, 1954' }, { ad: 'Christian History Institute, The great divorce', url: 'https://christianhistoryinstitute.org/magazine/article/great-divorce-schism' }, { ad: 'B. Whalen, Rethinking the Schism of 1054, Traditio 62, 2007' }], temsili: ['Altdiyakonun elçilere yetiştiği yer: anlatılarda kapıda ve sokakta, burada nefin içinde', 'Belgenin biçimi ve elçilerin giysileri', 'Ambon, templon ve kandiller 562–563 betimlemesinden; 1054’teki durumları bilinmiyor', 'Kubbedeki haç ve bezeme (o günkü kubbe mozaiği kayıp)', 'Halkın ve ruhbanın dizilişi'] },
};
