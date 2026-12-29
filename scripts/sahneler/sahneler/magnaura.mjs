// Yükselen taht: Magnaura Sarayı'nın kabul salonu, 949 güzü. −Z doğu (apsis, taht), +X güney. Döşeme 0, bema 1,05 m. Taht (0, −11,7).
// Güneş: ekim, ~14.45: gerçek yön ~215°, yükseklik ~31° → sahnede az 125 (yapının doğu ekseni −Z alındı). Güney üst pencerelerinden giren ışık yükselen tahta düşer.
// Olay (ozel/magnaura.ts): elçi girer, üç kez yere kapanır; aslanlar kükrer, kuşlar öter; taht perdesi kapanıp yükselir, imparator başka giysiyle görünür.
import fs from 'node:fs';
import { rastgele, dizi } from '../ortak.mjs';
const KUS = JSON.parse(fs.readFileSync(new URL('../modeller/magnaura/kuslar.json', import.meta.url)));
const d2 = Math.PI / 180, AZ = 125, YUK = 31, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
const BEMA = 1.05, AGAC = [2.95, -6.35], P = (m, o = {}) => ({ m: '#magnaura/' + m, x: 0, y: 0, z: 0, r: 0, modul: false, lod: 'yakin', ...o });
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const NEF = [-6.2, -1.6, 3, 7.6, 12].flatMap((z) => [[-3.1, 5.7, z], [3.1, 5.7, z]]), YAN = [-10, -4, 2, 8].flatMap((z) => [[-8.9, 4.45, z], [8.9, 4.45, z]]), kandil = [...NEF, ...YAN];
const f = rastgele(949);
/** Nefin iki yanında saray halkı: önde memurlar, arkada mızraklı kandidatlar; bakışları tahta ve elçiye. */
const sira = (s, x0, x1, z0, z1, ara, tohum) => { const r = rastgele(tohum), L = []; for (let z = z0; z < z1; z += ara * r.ara(0.8, 1.35)) { const x = s * r.ara(x0, x1), q = z; L.push([x, q, bak(x, q, s * -0.4, q > -2 ? q - 5 : -9) + r.ara(-16, 16)]); } return L; };
const parca = (L, k, i) => L.filter((_, n) => n % k === i);
const SAG = sira(1, 3.35, 3.95, -3.4, 11.5, 1.12, 3), SOL = sira(-1, 3.35, 4.0, -5.0, 11.8, 1.1, 8), SAG2 = sira(1, 4.6, 5.0, -2.6, 11, 1.7, 5), SOL2 = sira(-1, 4.6, 5.0, -4.2, 11, 1.65, 12);
const HEP = [...SAG, ...SOL];
export default {
  id: 'magnaura', ad: 'Yükselen taht', tarih: '949', odak: [0.5, -7], yaricap: 13, yakinMenzil: 200, ortaMenzil: 300,
  gok: { hdr: 'ogleden', gunes: { az: AZ, yuk: YUK, guc: 34, renk: '#ffe2b4' }, siddet: 2.4, pozlama: 1.34, ic: true, titresim: 0.03, sis: { renk: '#3a2a18', uzak: 220 } },
  zemin: null,
  yapilar: () => [
    P('yan'), P('yan', { r: 180 }), P('dogu'), P('bati'), P('tavan'), P('doseme'), P('bema'),
    ...dizi(7, (i) => [P(i % 2 ? 'perde-yesil' : 'perde', { x: 6.62, z: -12 + 4 * i, r: -90 }), P(i % 2 ? 'perde-yesil' : 'perde', { x: -6.62, z: -12 + 4 * i, r: 90 })]).flat(),
    P('perde-kapi', { z: 13.86, r: 180 }), P('koltuk', { x: 8.9, y: 0.34, z: -14.85 }), P('koltuk', { x: -8.9, y: 0.34, z: -14.85 }),
  ],
  esya: () => [
    { m: '#magnaura/agac', x: AGAC[0], y: 0, z: AGAC[1], r: 0 },
    { m: '#magnaura/aslan', x: -3.5, y: 0.8, z: -8.5, r: 9, s: 0.62 }, { m: '#magnaura/aslan', x: 3.5, y: 0.8, z: -8.5, r: -14, s: 0.62 },
    ...NEF.map(([x, y, z]) => ({ m: '#magnaura/avize', x, y, z, golgesiz: true })), ...YAN.map(([x, y, z]) => ({ m: '#magnaura/avize-yan', x, y, z, golgesiz: true })),
    ...[-9.6, -4, 4, 9.6].flatMap((z) => [-10.45, 10.45].map((x) => ({ m: '#ayasofya-ic/samdan', x, y: 0, z }))),
    ...[[-2.95, -10.35], [2.95, -10.35], [-4.9, -11.2], [4.9, -11.2]].map(([x, z]) => ({ m: '#ayasofya-ic/samdan', x, y: BEMA, z })),
  ],
  hareketli: [
    { m: '#magnaura/taht', ad: 'taht', x: 0, y: BEMA, z: -11.7 }, { m: '#magnaura/perde-taht', ad: 'perde-sol', x: -1.2, y: BEMA, z: -10.5 }, { m: '#magnaura/perde-taht', ad: 'perde-sag', x: 1.2, y: BEMA, z: -10.5, r: 180 },
    ...[-3.5, 3.5].flatMap((x) => [{ m: '#magnaura/aslan-kuyruk', ad: 'kuyruk', x, y: 1.5, z: -9 }, { m: '#magnaura/aslan-cene', ad: 'cene', x, y: 1.5, z: -8 }]), { m: '#magnaura/kus', ad: 'kus', x: 0, y: -40, z: 0 }, { m: '#magnaura/kanat', ad: 'kanat', x: 0, y: -40, z: 0 },
  ],
  aksesuar: { tac: { sekil: 'tac', kemik: 'bas' }, mizrak: { sekil: 'uzun-mizrak', kemik: 'elSag' }, sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#7c2426' }, asa: { sekil: 'asa', kemik: 'elSag' }, tepsi: { sekil: 'tepsi', kemik: 'elSol' }, balta: { sekil: 'balta', kemik: 'elSag' }, mum: { sekil: 'mum', kemik: 'elSag' } },
  kalabalik: () => [
    { ad: 'elci', kim: ['2-din-adami'], yerler: [[0, -5.3, 180]], yap: 'dur', klipler: ['dur', 'yuru', 'dus', 'egil'] },
    { ad: 'hadim', kim: ['2-candidatus'], yerler: [[-1.05, -4.7, 172], [1.05, -4.6, 188]], yap: 'dur', klipler: ['dur', 'yuru', 'egil'], renk: '#fff2dc' },
    { ad: 'imparator', kim: ['3-papaz'], yerler: [[0, -11.7, 0, 1.6]], yap: 'tut', aksesuar: ['tac'], klipler: ['tut'] },
    { ad: 'imparator-2', kim: ['3-papaz'], yerler: [[0, -11.7, 0, 1.6]], yap: 'tut', aksesuar: ['tac'], klipler: ['tut'], renk: '#a8486e', gizle: true },
    { ad: 'logothetes', kim: ['3-soylu-erkek'], yerler: [[-2.15, -6.9, 32]], yap: 'dur', klipler: ['dur', 'is'], renk: '#e8e0ff' },
    { ad: 'tercuman', kim: ['2-memur'], yerler: [[-2.35, -5.35, 75]], yap: 'dur', renk: '#e8c0a0' },
    // Bema: tahtın iki yanında kılıçlı muhafızlar ve odabaşı hadımlar
    { ad: 'bema', kim: ['2-asker-muhafiz'], yerler: [[-2.35, -11.0, 8, BEMA], [2.35, -11.0, -8, BEMA], [-4.9, -10.5, 10, BEMA], [5.2, -10.5, -12, BEMA]], yap: 'dur', aksesuar: ['balta'] },
    { ad: 'oda', kim: ['2-candidatus'], yerler: [[-3.4, -12.6, 25, BEMA], [3.4, -12.7, -25, BEMA], [-3.9, -11.5, 20, BEMA], [4.0, -11.6, -22, BEMA]], yap: 'dur', renk: '#fff0e0' },
    // Nef boyunca saray halkı
    { ad: 'saray', kim: ['2-memur'], yerler: parca(HEP, 4, 0), yap: 'dur', renk: '#e6b8b0' },
    { ad: 'saray-2', kim: ['3-soylu-erkek'], yerler: parca(HEP, 4, 1), yap: 'dur', renk: '#f0e2c8' },
    { ad: 'saray-3', kim: ['2-memur', '2-muhasebeci'], yerler: parca(HEP, 4, 2), yap: 'is', renk: '#d8e6c8' },
    { ad: 'saray-4', kim: ['2-din-adami', '3-galata-tuccari'], yerler: parca(HEP, 4, 3), yap: 'dur', renk: '#eadcf0' },
    { ad: 'kandidat', kim: ['2-candidatus'], yerler: [...parca(SAG2, 2, 0), ...parca(SOL2, 2, 1)], yap: 'dur', aksesuar: ['mizrak'] },
    { ad: 'sancaktar', kim: ['2-asker-muhafiz'], yerler: [...parca(SAG2, 2, 1), ...parca(SOL2, 2, 0)], yap: 'dur', aksesuar: ['sancak', 'mizrak'] },
    // Kapıda sıra bekleyen öbür elçiler ve hediyeleri
    { ad: 'bekleyen', kim: ['2-muhasebeci', '3-galata-tuccari', '2-sucu'], yerler: [[-1.9, 11.7, 165], [1.8, 12.1, 190], [-2.6, 12.7, 150], [2.7, 11.0, 200]], yap: 'dur', aksesuar: ['tepsi'], oran: 0.6 },
    // Yan neflerde sırasını bekleyip konuşanlar
    { ad: 'sohbet', kim: ['3-galata-tuccari', '2-memur', '2-muhasebeci'], yerler: [[9.4, -3.4, 60], [10.2, -2.7, 230], [9.5, -2.1, 130], [9.7, 5.2, 20], [9.9, 6.4, 195], [-9.4, 0.4, -50], [-10.1, 1.2, 140], [-9.3, 1.7, 215], [-9.8, -6.6, -10], [-9.7, -5.3, 185]], yap: 'is', renk: '#eadcd0' },
    // Yan neflerde gidip gelen hizmetliler
    { ad: 'hizmet', kim: ['2-candidatus', '2-memur'], n: 5, yol: [[7.9, -11.5], [7.9, 11.5]], dongu: 'gitgel', hiz: 0.9, aksesuar: ['tepsi'], oran: 0.6 },
    { ad: 'hizmet-2', kim: ['2-memur', '2-candidatus'], n: 5, yol: [[-7.9, 11.5], [-7.9, -11.5]], dongu: 'gitgel', hiz: 0.85, aksesuar: ['mum'], oran: 0.5, tohum: 9 },
  ],
  isikler: [
    ...NEF.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 105, renk: '#ffcf9c', r: 0.6 })), ...YAN.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 80, renk: '#ffcf9c', r: 0.5 })),
    ...[[0, 10.8, -5], [0, 10.8, 3], [0, 10.8, 10], [0, 8.4, -13.6]].map((yer) => ({ yer, guc: 320, renk: '#fff0dc', r: 2 })), ...[[-3.4, 3.6, -13.6], [3.4, 3.6, -13.6], [0, 3.6, -3.4]].map((yer) => ({ yer, guc: 130, renk: '#ffdcae', r: 1.2 })),
  ],
  hava: [
    { tur: 'ates', yerler: NEF.flatMap(([x, y, z]) => dizi(8, (k) => [x + 0.72 * Math.cos(k * 0.785), y + 0.01, z + 0.72 * Math.sin(k * 0.785)])), boy: 0.09 }, { tur: 'halka', yerler: kandil, boy: 1.4, renk: '#ffb060', parlak: 0.07 },
    { tur: 'ates', yerler: [[-2.95, -10.35], [2.95, -10.35], [-4.9, -11.2], [4.9, -11.2]].map(([x, z]) => [x, BEMA + 1.97, z]).concat([-9.6, -4, 4, 9.6].flatMap((z) => [-10.45, 10.45].map((x) => [x, 1.97, z]))), boy: 0.1 },
    { tur: 'isin', yerler: dizi(7, (i) => [6.0, 10.9, -12 + 4 * i]), yon: GUN, boyut: [1.5, 2.4], uzun: 17, renk: '#ffe4b4', parlak: 0.07 },
    { tur: 'toz', kutu: [-6, 0.5, -13, 6, 11, 12], n: 700, renk: '#ffdca0' },
    { tur: 'duman', yerler: [[-3.0, BEMA + 0.4, -9.9]], n: 12, boyut: [0.12, 1.3], omur: 9, hiz: 0.45, yogun: 0.16, koz: 0, renk: '#d8d0c0', ruzgar: [0.05, 0, 0.1] },
  ],
  bilgi: [
    { baslik: 'Taht nasıl yükseliyordu?', metin: 'Liutprand düzeneği göremedi; üzüm cenderesinin kollarını kaldıran türden bir araç olabileceğini düşündü. Buradaki vida, perde ve örtülü taht bu tahmine dayanan bir canlandırmadır.', yer: [1.9, 2.4, -9.6], duzey: 'temsili', kaynak: [{ ad: 'Liutprand, Antapodosis 6.5 (çev. F. A. Wright, 1930)', url: 'https://archive.org/details/in.ernet.dli.2015.168391' }], menzil: 15 },
    { baslik: 'Altın ağaç', metin: 'Tahtın önünde yaldızlı tunçtan bir ağaç duruyordu. Dallarındaki yaldızlı tunç kuşların her biri kendi türünün sesini çıkarıyordu.', yer: [AGAC[0] - 0.9, 2.3, AGAC[1] + 0.9], duzey: 'belgeli', kaynak: [{ ad: 'Liutprand, Antapodosis 6.5 (çev. F. A. Wright, 1930)', url: 'https://archive.org/details/in.ernet.dli.2015.168391' }], menzil: 14 },
    { baslik: 'Kükreyen aslanlar', metin: 'Liutprand altın kaplı aslanların tunçtan mı ahşaptan mı olduğunu seçemedi. Kuyruklarını yere vuruyor, ağızları açık, dilleri oynayarak kükrüyorlardı. Önceden sorup öğrendiği için korkmadığını yazar.', yer: [-3.4, 2.7, -7.5], duzey: 'belgeli', kaynak: [{ ad: 'Liutprand, Antapodosis 6.5 (çev. F. A. Wright, 1930)', url: 'https://archive.org/details/in.ernet.dli.2015.168391' }], menzil: 14 },
    { baslik: 'Magnaura', metin: 'Büyük Saray’ın kuzeydoğusundaki bu kabul salonunda yabancı elçiler ağırlanırdı. Törenler Kitabı tahtına “Süleyman’ın tahtı” der. Salonun planı kesin bilinmez: iki yan nefli bir bazilika da kubbeli bir yapı da önerilmiştir.', yer: [-2.7, 2.3, 4.2], duzey: 'tahmin', kaynak: [{ ad: 'C. Mango, “Magnaura”, Oxford Dictionary of Byzantium, 1991' }, { ad: 'J. Kostenec, Observations on the Great Palace, Reading Medieval Studies 31, 2005', url: 'https://centaur.reading.ac.uk/84544/' }], menzil: 13 },
  ],
  gez: { baslangic: [1.5, 1.2, 176, 0], alan: [-10.7, -12.8, 10.7, 13.4], adim: 0.2, tavan: 4.5, yasak: [[[-1.75, -13.2], [1.75, -13.2], [1.75, -10.1], [-1.75, -10.1]], [[-0.55, -7.2], [0.55, -7.2], [0.55, -4.7], [-0.55, -4.7]], [[2.25, -7.05], [3.65, -7.05], [3.65, -5.65], [2.25, -5.65]]] },
  pisir: { boy: 3072, ornek: 14 },
  ozel: 'magnaura',
  cekim: { magnaura: { yol: [{ p: [-1.7, 3.3, 5.6], b: [0.5, 3.4, -11.7], a: 50 }, { p: [-2.4, 2.15, 0.7], b: [0.45, 3.75, -11.7], a: 53 }, { p: [-2.2, 1.8, -0.7], b: [0.6, 4.1, -11.7], a: 57 }, { p: [1.3, 2.1, 0.6], b: [0.1, 4.0, -11.7], a: 54 }], sure: 40, gelis: 6, dar: [{ p: [-1.0, 3.0, 6.0], b: [0.1, 3.6, -11.7], a: 56 }, { p: [-1.6, 2.0, 1.6], b: [0.1, 4.2, -11.7], a: 60 }, { p: [1.2, 1.9, 0.4], b: [0, 4.4, -11.7], a: 62 }] } },
  ses: { kus: 0.5, yanki: 0.8, kalabalik: 0.22, makine: 0.12, ilahi: 0.12 },
  belge: { ozet: 'Ağaç, kuşlar, aslanlar, yükselen taht ve değişen giysi elçi Liutprand’ın kendi anlatısındandır. Salonun planı ve bezemesi, dönemin saray ve kiliselerinden yola çıkan bir tahmindir.', duzey: 'tahmin', kaynaklar: [{ ad: 'Liutprand, Antapodosis 6.5 (çev. F. A. Wright, The Works of Liudprand of Cremona, 1930)', url: 'https://archive.org/details/in.ernet.dli.2015.168391' }, { ad: 'VII. Konstantinos, Törenler Kitabı (De Ceremoniis) 2.15' }, { ad: 'C. Mango, “Magnaura”, Oxford Dictionary of Byzantium, 1991' }, { ad: 'J. Kostenec, Reading Medieval Studies 31, 2005', url: 'https://centaur.reading.ac.uk/84544/' }], temsili: ['Tahtı kaldıran vida ve tahtın perdeli örtüsü: düzenek bilinmiyor', 'Salonun planı, ölçüleri, mozaik ve mermerleri, kaset tavan', 'Taht, ağaç ve aslanların biçimi, aslanların sayısı', 'İmparatorun yüzü ve iki giysisi', 'Saray halkının dizilişi ve giysileri (figürler geç Roma ve geç Bizans modelleri)'] },
};
