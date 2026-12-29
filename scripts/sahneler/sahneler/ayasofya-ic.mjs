// Ayasofya'nın içi, 27 Aralık 537: açılış ayini. X yapının güneyi, −Z apsis (gerçekte ~123°, doğu-güneydoğu). Kubbe merkezi (0, 0), döşeme 0, galeri 12,3 m.
// Güneş: 27 Aralık, saat ~10.30, gerçek yön ~152°, yükseklik ~21° → sahnede az 29.
import { rastgele, dizi } from '../ortak.mjs';
import { ayasofya, EX, EZ, GALERI, BEMA, SUNAK_Z } from './ortak-ayasofya.mjs';
const f = rastgele(537), d2 = Math.PI / 180, AZ = 29, YUK = 21, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
// Kandiller: kubbe altında iki halka, ambon çevresi, neflerde ve sunakta kısa zincirli olanlar
const HALKA = [...dizi(16, (i) => [11.6 * Math.cos(((i + 0.5) / 16) * 2 * Math.PI), 5.6, 11.6 * Math.sin(((i + 0.5) / 16) * 2 * Math.PI)]), ...dizi(8, (i) => [6.6 * Math.cos((i / 8) * 2 * Math.PI), 6.7, 6.6 * Math.sin((i / 8) * 2 * Math.PI) + 0.6])];
const NEF = [-8.8, -4.4, 0, 4.4, 8.8].flatMap((z) => [[17.6, 6.4, z], [-17.6, 6.4, z]]), GAL = [-9.4, -3.1, 3.1, 9.4].flatMap((z) => [[18.6, 17.0, z], [-18.6, 17.0, z]]);
const EKS = [[EX, -EZ], [-EX, -EZ], [EX, EZ], [-EX, EZ]].map(([x, z]) => [x, 6.6, z]);
const kandil = [...HALKA, ...NEF, ...GAL, ...EKS];
// Kalabalık: orta yol (|x| < 2,6) alaya açık; iki yanda erkekler, bakış ambona
const KAM = [-4.4, 17.2]; // belgesel kamerasının durduğu yer: önü ve çevresi boş
const yan = (n, x0, x1, z0, z1, tohum, y = 0) => { const r = rastgele(tohum), L = []; for (let k = 0; k < 4000 && L.length < n; k++) { const x = r.ara(x0, x1), z = r.ara(z0, z1); if (Math.hypot(x - KAM[0], z - KAM[1]) < 2.6 || (x < -2 && z < 17 && z > 3 && Math.abs(x + 4.4 + (z - 17) * -0.28) < 1.6) || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.92)) continue; const hedef = z > 6 ? [x * 0.15, z - 5] : [0, -7]; L.push([x, z, bak(x, z, ...hedef) + r.ara(-22, 22), y]); } return L; };
const parca = (L, k, i) => L.filter((_, n) => n % k === i);
const SAG = yan(66, 4.3, 14.4, -4, 27, 11), SOL = yan(56, -14.4, -4.3, 5.6, 28, 23);
const galeri = (tohum) => { const r = rastgele(tohum), L = []; for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const z0 = -11 + 3.143 * i; for (const dz of [0.95, 1.95]) if (r() < 0.86) L.push([s * 16.75, z0 + dz + r.ara(-0.15, 0.15), s > 0 ? -90 + r.ara(-25, 25) : 90 + r.ara(-25, 25), GALERI]); } return L; };
const GK = galeri(5);
const dogu = (s, tohum) => { const r = rastgele(tohum), L = []; for (let k = 0; k < 4000 && L.length < 19; k++) { const x = r.ara(4.9, 14), z = r.ara(-20.5, -5.2); if ((Math.abs(x) > 11.8 && Math.hypot(x - EX, z + EZ) > 5.2 && z < -13) || L.some((q) => Math.hypot(s * q[0] - x, q[1] - z) < 1.05)) continue; L.push([s * x, z, s * -90 + r.ara(-35, 35) + s * (z > -10 ? -25 : 25)]); } return L; };
const DOGU_G = dogu(1, 31), DOGU_K = dogu(-1, 57);
export default {
  id: 'ayasofya-ic', ad: 'Ayasofya’nın içi', tarih: '27 Aralık 537', odak: [0, 2], yaricap: 30, yakinMenzil: 200, ortaMenzil: 300,
  gok: { hdr: 'sabah', gunes: { az: AZ, yuk: YUK, guc: 58, renk: '#ffeacb' }, siddet: 2.5, pozlama: 1.35, ic: true, titresim: 0.03, sis: { renk: '#3a2c1a', uzak: 260 } },
  zemin: null,
  yapilar: () => ayasofya({ kubbe: 537, apsis: 'hac' }),
  esya: () => [
    ...HALKA.map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil', x, y, z, golgesiz: true })), ...[...NEF, ...GAL, ...EKS].map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil-kisa', x, y, z, golgesiz: true })),
    ...[[-2.4, -28.4], [2.4, -28.4], [-3.4, 1.6], [3.4, 1.6]].map(([x, z]) => ({ m: '#ayasofya-ic/samdan', x, y: z < -20 ? BEMA : 0, z })),
    { m: '#ayasofya-ic/kursu', x: 0, y: 2.6, z: -6.6, r: 0 },
  ],
  aksesuar: { mum: { sekil: 'mum', kemik: 'elSag' }, hac: { sekil: 'hac', kemik: 'elSag' }, tac: { sekil: 'tac', kemik: 'bas' }, kitap: { sekil: 'kitap', kemik: 'elSol' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSag' } },
  kalabalik: () => [
    // Ambonun önünde: imparator, patrik, yanlarında saray ve muhafızlar
    { ad: 'imparator', kim: ['2-memur'], yerler: [[0.75, 1.2, 180]], yap: 'dua', aksesuar: ['tac'], renk: '#c89ad0' },
    { ad: 'patrik', kim: ['3-papaz'], yerler: [[-0.75, 1.0, 180]], yap: 'dua' },
    { ad: 'saray', kim: ['2-memur', '2-muhasebeci', '2-senator-varlikli-kadin'], yerler: [[2.3, 2.7, 190], [3.3, 3.7, 200], [2.2, 4.4, 182], [3.5, 5.4, 188], [2.4, 6.4, 180]], yap: 'dur' },
    { ad: 'muhafiz', kim: ['2-candidatus'], yerler: [[4.1, 0.6, 180], [4.3, 8.2, 192], [-4.3, 8.2, 168], [-4.1, 0.6, 180]], yap: 'dur', aksesuar: ['mizrak'] },
    { ad: 'ruhban', kim: ['3-papaz'], yerler: [[-2.3, 2.5, 172], [-3.2, 3.6, 166], [-2.2, 4.5, 178], [-3.3, 5.6, 172]], yap: 'dua', aksesuar: ['mum'], oran: 0.6, renk: '#fff4e0' },
    { ad: 'okuyucu', kim: ['3-papaz'], yerler: [[0, -6.05, 0, 2.6]], yap: 'dua', renk: '#fffaf0' },
    { ad: 'sunaktakiler', kim: ['3-papaz'], yerler: [[-1.0, SUNAK_Z - 1.4, 0, 0.32], [0.2, SUNAK_Z - 1.45, 0, 0.32], [-3.2, -27.6, 20, BEMA], [3.3, -27.8, -20, BEMA], [-4.6, -25.4, 60, BEMA], [4.6, -25.2, -60, BEMA]], yap: 'dua' },
    // Mumlu alay: kapıdan girer, ambonun önünden kuzey nefine geçer, durmadan akar
    { ad: 'alay', kim: ['3-papaz', '2-din-adami', '3-papaz', '2-din-adami'], n: 22, yol: [[-1.4, 46], [-1.2, 36], [-1.0, 24], [-1.3, 14], [-4.6, 8.4], [-10.5, 4.6], [-16.1, 4.4], [-21.5, 4.0], [-22.6, 8.6], [-22.8, 21]], sira: 2, yay: 0.95, aralik: 3.1, dongu: 'sar', hiz: 0.55, aksesuar: ['mum', 'mum', 'kitap'], oran: 0.85 },
    { ad: 'muhafiz-2', kim: ['2-asker-muhafiz'], yerler: dizi(6, (i) => [3.35, 9.6 + 3.3 * i, -92 + (i % 2) * 6]), yap: 'dur', aksesuar: ['uzun-mizrak'] },
    { ad: 'koro', kim: ['3-papaz'], yerler: [0, 2, 4].flatMap((i) => [[2.75, -13.6 - 1.55 * i, -78 - 3 * i], [-2.75, -15.6 - 1.4 * i, 78 + 3 * i]]), yap: 'dua', aksesuar: ['mum'], oran: 0.7, renk: '#fff0dc' },
    { ad: 'koro-2', kim: ['2-din-adami', '2-kole-hizmetci'], yerler: [[2.95, -15.2, -84], [2.7, -18.2, -92], [-2.95, -14.1, 80], [-2.7, -17.1, 96]], yap: 'dua', renk: '#f4ecff', tohum: 5 },
    { ad: 'dogu-g', kim: ['2-zanaatkar-dukkanci', '2-muhasebeci', '!2-kisi-tunika'], yerler: DOGU_G, yap: 'dur' },
    { ad: 'dogu-k', kim: ['2-sucu', '2-forum-hatibi', '2-kumas-saticisi'], yerler: DOGU_K, yap: 'dur' },
    { ad: 'halk-g', kim: ['2-satici-seyyar', '2-sucu', '2-din-adami'], yerler: parca(SAG, 3, 0), yap: 'dur' },
    { ad: 'halk-g2', kim: ['2-zanaatkar-dukkanci', '!2-kisi-tunika', '2-forum-hatibi'], yerler: parca(SAG, 3, 1), yap: 'dua' },
    { ad: 'halk-g3', kim: ['2-muhasebeci', '!2-kisi-paenula', '2-kole-hizmetci'], yerler: parca(SAG, 3, 2), yap: 'dur' },
    { ad: 'halk-k', kim: ['2-zanaatkar-dukkanci', '2-sucu', '2-muhasebeci'], yerler: parca(SOL, 3, 0), yap: 'dur' },
    { ad: 'halk-k2', kim: ['2-din-adami', '!2-kisi-paenula', '2-satici-seyyar'], yerler: parca(SOL, 3, 1), yap: 'dur' },
    { ad: 'halk-k3', kim: ['2-forum-hatibi', '!2-kisi-tunika', '2-kole-hizmetci'], yerler: parca(SOL, 3, 2), yap: 'dua' },
    { ad: 'galeri', kim: ['2-kadin-orta', '2-senator-varlikli-kadin', '2-kumas-saticisi'], yerler: parca(GK, 2, 0), yap: 'dur' },
    { ad: 'galeri-2', kim: ['2-kadin-yoksul', '!2-kisi-stola', '2-kadin-orta'], yerler: parca(GK, 2, 1), yap: 'dur' },
  ],
  isikler: [
    ...HALKA.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 90, renk: '#ffcf9c', r: 0.5 })), ...[...NEF, ...EKS].map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 70, renk: '#ffcf9c', r: 0.4 })), ...GAL.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 60, renk: '#ffcf9c', r: 0.4 })),
    ...[[0, 7, -33.5], [0, 33, -21], [0, 33, 21], [9, 10, 14], [-9, 10, 14], [0, 11, -13], [0, 10, 30]].map((yer) => ({ yer, guc: 420, renk: '#ffe6c0', r: 2.5 })),
  ],
  hava: [
    { tur: 'ates', yerler: HALKA.flatMap(([x, y, z]) => [0, 1, 2, 3].map((k) => [x + 0.54 * Math.cos(k * 1.571), y + 0.01, z + 0.54 * Math.sin(k * 1.571)])), boy: 0.09 }, { tur: 'halka', yerler: kandil, boy: 1.5, renk: '#ffb060', parlak: 0.12 },
    { tur: 'isin', yerler: dizi(6, (i) => { const a = (90 - AZ - 49.5 + 18 * i) * d2; return [15.4 * Math.cos(a), 42.2, -15.4 * Math.sin(a)]; }), yon: GUN, boyut: [1.3, 2.2], uzun: 38, renk: '#ffeccc', parlak: 0.26 },
    { tur: 'isin', yerler: [-41.8, 0, 41.8].map((a) => [6.3 * Math.sin(a * d2), 17.4, -38.3 - 6.3 * Math.cos(a * d2)]), yon: GUN, boyut: [1.7, 5], uzun: 46, renk: '#ffeccc', parlak: 0.15 },
    { tur: 'toz', kutu: [-14, 0.5, -20, 14, 26, 26], n: 900, renk: '#ffdca0' },
    { tur: 'duman', yerler: [[0, 1.5, SUNAK_Z + 2.2]], n: 14, boyut: [0.2, 1.8], omur: 9, hiz: 0.45, yogun: 0.18, koz: 0, renk: '#d8d0c0', ruzgar: [0.05, 0, 0.1] },
  ],
  bilgi: [
    { baslik: 'İlk kubbe', metin: 'Bu kubbe bugünkünden daha basıktı. 557 depreminin ardından, 558’de onarılırken çöktü; yerine altı metre kadar yüksek olan yapıldı. İlk kubbenin tam biçimi bilinmiyor.', yer: [0, 3.2, 12], duzey: 'tahmin', kaynak: [{ ad: 'R. J. Mainstone, Hagia Sophia, 1988' }, { ad: 'W. R. Lethaby ve H. Swainson, The Church of Sancta Sophia, 1894' }], menzil: 18 },
    { baslik: 'Ambon', metin: 'Kutsal metinler nefin ortasındaki bu yüksek kürsüden okunurdu. 537’deki biçimi bilinmiyor; buradaki, 558’deki çöküşten sonra yapılan yenisini anlatan Paulos Silentiarios’un dizelerine dayanır.', yer: [-3.9, 2.6, -2.6], duzey: 'tahmin', kaynak: [{ ad: 'Paulos Silentiarios, Ayasofya’nın Betimlenmesi, 562–563 (çev. Lethaby ve Swainson, 1894)' }], menzil: 12 },
    { baslik: 'Kandil halkaları', metin: 'Kubbeden uzun zincirlerle gümüş halkalar sarkar, deliklerine yağ dolu cam kandiller oturtulurdu. Paulos Silentiarios, gece kilisenin içini saran bu ışığı uzun uzun anlatır.', yer: [9.9, 3.6, 7.2], duzey: 'belgeli', kaynak: [{ ad: 'Paulos Silentiarios, Ayasofya’nın Betimlenmesi, 562–563 (çev. Lethaby ve Swainson, 1894)' }], menzil: 13 },
    { baslik: 'Taşların yolculuğu', metin: 'Yeşil sütunlar Teselya’dan, köşelerdeki kızıl porfirler Mısır’dan, döşemenin mermeri Marmara Adası’ndan geldi. Duvarlardaki levhalar ikiye biçilip kitap gibi açılmış, damarları birbirine eş düşürülmüştür.', yer: [-14.2, 2.8, 9.4], duzey: 'belgeli', kaynak: [{ ad: 'Paulos Silentiarios, Ayasofya’nın Betimlenmesi, 562–563 (çev. Lethaby ve Swainson, 1894)' }, { ad: 'R. J. Mainstone, Hagia Sophia, 1988' }], menzil: 12 },
    { baslik: 'Kadınların yeri', metin: 'Prokopios, yan sahınların birinin erkeklere, öbürünün kadınlara ayrıldığını, üst kattaki galerilerin de kadınların yeri olduğunu yazar. Kimin nerede durduğu sonraki yüzyıllarda değişti.', yer: [13.9, 3.2, -3.2], duzey: 'belgeli', kaynak: [{ ad: 'Prokopios, Yapılar 1.1' }], menzil: 12 },
    { baslik: 'Resimsiz mozaik', metin: 'Justinianus’un kilisesinden kalan mozaiklerde insan yüzü yoktur: altın zemin üstünde haçlar, bantlar, yaprak ve yıldız desenleri görülür. Bugün tanıdığımız figürlü mozaikler 9. yüzyıldan sonra yapıldı.', yer: [2.2, 3.4, 24.5], duzey: 'belgeli', kaynak: [{ ad: 'R. J. Mainstone, Hagia Sophia, 1988' }, { ad: 'C. Mango, Materials for the Study of the Mosaics of St. Sophia at Istanbul, 1962' }], menzil: 13 },
  ],
  gez: { baslangic: [0.9, 30, 180, 0], alan: [-15.4, -21, 15.4, 37.6], adim: 0.25, tavan: 3.4 },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    'ayasofya-ic': { yol: [{ p: [2.2, 3.4, 31], b: [0, 5.8, 0], a: 50 }, { p: [-4.4, 2.7, 17.2], b: [2.0, 10.2, -8], a: 55 }, { p: [-6.0, 9.5, 20.5], b: [1.8, 20, -9], a: 55 }, { p: [-2.0, 15, 17.5], b: [1.2, 41, -8], a: 55 }], sure: 46, gelis: 7, dar: [{ p: [1.6, 3.4, 31], b: [0, 7, 0], a: 58 }, { p: [-3.4, 2.7, 17.6], b: [0.3, 11, -9], a: 60 }, { p: [-5, 9.5, 20.5], b: [0.3, 20, -9], a: 60 }, { p: [-1.5, 15, 17.5], b: [0.4, 41, -8], a: 60 }] },
  },
  ses: { ilahi: 0.8, yanki: 0.8, kalabalik: 0.25 },
  belge: { ozet: 'Yapının ölçüleri bugün ayakta olan binadan ve ölçülü çizimlerden alındı. Açılış günü yazılı kaynaklardan bilinir.', duzey: 'belgeli', kaynaklar: [{ ad: 'Prokopios, Yapılar 1.1' }, { ad: 'Paulos Silentiarios, Ayasofya’nın Betimlenmesi, 562–563 (çev. Lethaby ve Swainson, 1894)' }, { ad: 'R. J. Mainstone, Hagia Sophia, 1988' }, { ad: 'W. R. Lethaby ve H. Swainson, The Church of Sancta Sophia, 1894' }], temsili: ['İlk kubbenin eğrisi ve bezemesi (558’de çöktü, biçimi bilinmiyor)', 'Ambon, templon, sunak ve kandiller (562–563 betimlemesinden)', 'Yan sahınlar ve galeriler sadeleştirildi', 'Törenin düzeni, giysiler ve kişilerin yeri', 'Işığın saati'] },
};
