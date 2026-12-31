// Süleymaniye'nin içi, 1557: cuma namazından sonra. −Z kıble (gerçekte ~138°). Kubbe merkezi (0, 0), döşeme 0.
// Güneş: yaz ortası, öğleden sonra; gerçek yön ~240°, yükseklik ~47° → sahnede az 102 (sütunlu yan perdenin pencerelerinden girer).
import { rastgele, dizi } from '../ortak.mjs';
import { suleymaniyeIc, KURSU, HALKA_Y } from './ortak-suleymaniye.mjs';
const d2 = Math.PI / 180, AZ = 102, YUK = 47, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const cember = (R, n, kay = 0.5) => dizi(n, (i) => [R * Math.cos(((i + kay) / n) * 2 * Math.PI), HALKA_Y, R * Math.sin(((i + kay) / n) * 2 * Math.PI)]);
const YAN = [[0, -19], [0, 19], ...[1, -1].flatMap((s) => [-21, 0, 21].map((z) => [21.9 * s, z]))];
// Yerler: kürsünün önünde vaaz dinleyenler, ortada Kur'an halkası, ardında seyrelmiş saflar
const KAM = [5.9, 6.6], KR = [3.6, -5.2]; // belgesel kamerası ve okuma halkası
const DOLU = []; const bos = (x, z, r = 1.05) => !DOLU.some((q) => Math.hypot(q[0] - x, q[1] - z) < r); const koy = (L, x, z, y, r) => { if (!bos(x, z, r)) return; DOLU.push([x, z]); L.push([x, z, y]); };
const f = rastgele(1557), VAAZ = [], HALKA = [], SAF = [];
for (let k = 0; k < 5; k++) { const R = 3.0 + 1.35 * k, n = Math.floor((R * 1.75) / 1.25); for (let i = 0; i < n; i++) { const a = (-8 + (i + 0.5) * (108 / n) + f.ara(-3, 3)) * d2, x = KURSU[0] + R * Math.sin(a) + 0.2, z = KURSU[1] + R * Math.cos(a); if (x < -12.7 || x > -1.6 || f() < 0.1) continue; koy(VAAZ, x, z, bak(x, z, KURSU[0], KURSU[1]) + f.ara(-8, 8)); } }
for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * 2 * Math.PI; koy(HALKA, KR[0] + 2.35 * Math.sin(a), KR[1] + 2.35 * Math.cos(a), (a * 180) / Math.PI + 180 + f.ara(-10, 10)); }
for (let k = 0; k < 24; k++) { const z = -19.4 + 1.5 * k; for (let i = 0; i < 17; i++) { const x = -11.6 + 1.42 * i + f.ara(-0.22, 0.22), zz = z + f.ara(-0.18, 0.18), p = z < -10 ? 0.5 : z < 4 ? 0.34 : 0.2; if (f() > p || (x < -0.2 && z > 8) || Math.hypot(x - KAM[0], zz - KAM[1]) < 2.8 || Math.hypot(x - KR[0], zz - KR[1]) < 3.6 || (Math.abs(x + 1) < 1.5) || (x > 6.4 && z < -9.5) || (x > 8 && Math.abs(z + 14) < 4) || (z > KAM[1] - 5 && z < KAM[1] && Math.abs(x - KAM[0] + (KAM[1] - z) * 0.38) < 2.2) || (z > KAM[1] && z < 26 && Math.abs(x - 5.9 + (z - 6.6) * 0.26) < 1.3)) continue; koy(SAF, x, zz, 180 + f.ara(-12, 12)); } }
const OT = [...VAAZ, ...HALKA, ...SAF], bol = (n, i) => OT.filter((_, k) => (k * 7 + Math.floor(k / 5)) % n === i);
const TON = ['#ffffff', '#cdd8e4', '#efe2c8', '#e4cbc2', '#cddac6', '#f6eedf', '#c6cedb'];
const RAHLE = [...HALKA.filter((_, i) => i % 2 === 0), ...SAF.filter((_, i) => i % 6 === 1)].map(([x, z, y]) => ({ m: '#suleymaniye-ic/rahle', x: x + 0.62 * Math.sin(y * d2), z: z + 0.62 * Math.cos(y * d2), r: y + 180 }));
const MER = [6.7, -6.9]; // kandilcinin merdiveni: büyük halkanın altında
const SARIK = (o = {}) => ({ m: '#karadan-gemiler/sarik', kemik: 'bas', yer: [0, -0.01, 0], ...o });
export default {
  id: 'suleymaniye-ic', ad: 'Süleymaniye’nin içi', tarih: '1557', odak: [0, -2], yaricap: 30, yakinMenzil: 200, ortaMenzil: 300,
  gok: { hdr: 'sabah', gunes: { az: AZ, yuk: YUK, guc: 62, renk: '#ffedd2' }, siddet: 3.0, pozlama: 1.3, ic: true, titresim: 0.02, sis: { renk: '#4a3f30', uzak: 320 } },
  zemin: null,
  yapilar: () => suleymaniyeIc(),
  esya: () => [
    ...['buyuk', 'orta', 'kucuk'].map((k) => ({ m: `#suleymaniye-ic/halka-${k}`, x: 0, y: HALKA_Y, z: 0, golgesiz: true })), ...YAN.map(([x, z]) => ({ m: '#suleymaniye-ic/halka-kucuk', x, y: HALKA_Y, z, golgesiz: true })),
    ...RAHLE, ...[-2.9, 2.9].map((x) => ({ m: '#suleymaniye-ic/samdan', x, y: 0.16, z: -26.6 })), { m: '#suleymaniye-ic/merdiven', x: MER[0], z: MER[1], r: 45 },
  ],
  aksesuar: { sarik: SARIK(), 'sarik-b': SARIK({ olcek: 1.12 }), bork: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.022, 0.028], olcek: 0.9 }, kitap: { sekil: 'kitap', kemik: 'elSol' }, kova: { sekil: 'kova', kemik: 'elSag', olcek: 0.7 }, kandil: { sekil: 'kandil', kemik: 'elSag' }, asa: { sekil: 'asa', kemik: 'elSag' } },
  kalabalik: () => [
    { ad: 'vaiz', kim: ['4-dilenci'], yerler: [[KURSU[0], KURSU[1] - 0.1, 28, KURSU[2]]], yap: 'dur', aksesuar: ['sarik-b'], renk: '#e8f0e4' },
    ...TON.map((renk, i) => ({ ad: `oturan-${i}`, kim: ['4-dilenci'], yerler: bol(TON.length, i), yap: 'dur', aksesuar: [i % 3 ? 'sarik' : 'sarik-b'], renk, tohum: i + 1 })),
    // Nafile kılanlar, ayakta duranlar
    { ad: 'namaz', kim: ['4-softa', '4-alim', '3-soylu-erkek', '3-zanaatkar-dukkanci'], yerler: [[-2.2, -21.4, 180], [1.9, -20.2, 182], [3.7, -21.6, 178], [-4.9, -22.6, 180], [5.6, -18.6, 180]], yap: 'dua', aksesuar: ['sarik'], oran: 1 },
    { ad: 'ayakta', kim: ['4-alim', '3-soylu-erkek', '4-softa'], yerler: [[10.6, 1.5, -60], [11.6, 2.6, -120], [11.4, 0.4, -20], [-12.2, 6.6, 60], [-11.2, 7.6, 170], [16.8, 8.6, -140], [17.9, 7.4, -50]], yap: 'dur', aksesuar: ['sarik', 'sarik-b'], tohum: 9 },
    { ad: 'nobetci', kim: ['3-savunucu-rum-okcu'], yerler: [[-14.6, -19.2, 62], [-14.9, -24.4, 80], [2.6, 27.0, 200], [-2.6, 27.0, 160]], yap: 'dur', aksesuar: ['bork'], oran: 1, renk: '#c79a92' },
    // Kapıya doğru dağılanlar: iki kol, durmadan akar
    ...[[['4-softa', '3-zanaatkar-dukkanci', '4-dervis'], 0.55, 0, '#ffffff'], [['3-soylu-erkek', '4-kurt-arnavut-tasra', '4-alim'], -0.6, 2.1, '#efe4d2'], [['4-dervis', '4-softa', '3-zanaatkar-dukkanci'], 0.1, 4.6, '#d6dfca']].map(([kim, dx, bas, renk], i) => ({ ad: `cikan-${i}`, kim, n: 6, yol: [[-1.2, -17], [-1.0, -6], [-1.3, 4], [-3.6, 13], [-3.2, 20], [-0.6, 26.2], [0, 30]].map(([x, z]) => [x + dx, z]), sira: 1, yay: 0.25, aralik: 8.4, bas: bas + 1, dongu: 'sar', hiz: 0.7, aksesuar: ['sarik', 'sarik-b'], oran: 0.95, renk, tohum: 40 + i })),
    { ad: 'cikan-yan', kim: ['3-zanaatkar-dukkanci', '4-softa', '4-dervis'], n: 8, yol: [[17.4, -24], [17.0, -9.6], [16.9, 0], [17.4, 9.8], [18.2, 24]], sira: 1, yay: 0.8, aralik: 5.6, dongu: 'gitgel', hiz: 0.65, aksesuar: ['sarik'], oran: 0.8, tohum: 4 },
    { ad: 'cikan-yan-2', kim: ['4-softa', '3-soylu-erkek', '4-kurt-arnavut-tasra', '3-zanaatkar-dukkanci'], n: 8, yol: [[-17.4, -8], [-16.9, 0], [-17.4, 9.8], [-18.2, 24]], sira: 1, yay: 0.8, aralik: 4.2, dongu: 'gitgel', hiz: 0.65, aksesuar: ['sarik'], oran: 0.8, tohum: 6 },
    // Kandilciler: biri merdivende, biri yağ taşır
    { ad: 'kandilci', kim: ['4-softa'], yerler: [[MER[0], MER[1], 135, 2.03]], yap: 'is', aksesuar: ['kandil'], oran: 1 },
    { ad: 'kandilci-2', kim: ['4-kurt-arnavut-tasra'], yerler: [[MER[0] + 1.0, MER[1] + 0.9, 225]], yap: 'dur', aksesuar: ['kova'], oran: 1 },
    { ad: 'yagci', kim: ['3-zanaatkar-dukkanci'], n: 1, yol: [[7.6, -4.6], [9.6, 0.4], [10.0, 6.2]], dongu: 'gitgel', hiz: 0.6, aksesuar: ['kova'], oran: 1 },
  ],
  isikler: [
    ...cember(9.4, 12).map((yer) => ({ yer: [yer[0], yer[1] - 0.25, yer[2]], guc: 60, renk: '#ffcf9c', r: 0.5 })), ...cember(5, 8).map((yer) => ({ yer: [yer[0], yer[1] - 0.25, yer[2]], guc: 60, renk: '#ffcf9c', r: 0.5 })), ...YAN.map(([x, z]) => ({ yer: [x, HALKA_Y - 0.3, z], guc: 150, renk: '#ffcf9c', r: 0.9 })),
    ...[1, -1].flatMap((x) => [-24, -14.1, -3, 3, 8.6, 20, 25].map((z) => ({ yer: [26.7 * x, 3.0, z], guc: 55, renk: '#ffdcb0', r: 0.6 }))),
    ...[[0, 33, -20], [0, 33, 20], [0, 11, -22], [0, 11, 22], [20, 14, 0], [-20, 14, 0], [21, 13, 21], [21, 13, -21], [-21, 13, 21], [-21, 13, -21]].map((yer) => ({ yer, guc: 380, renk: '#fff0d8', r: 2.4 })),
  ],
  hava: [
    { tur: 'ates', yerler: [...cember(9.4, 72), ...cember(6.2, 48), ...cember(3, 24), ...YAN.flatMap(([a, b]) => cember(3, 24).map(([x, y, z]) => [x + a, y, z + b]))].map(([x, y, z]) => [x, y + 0.01, z]), boy: 0.085 },
    { tur: 'halka', yerler: [...cember(9.4, 24), ...cember(6.2, 14), ...cember(3, 8), ...YAN.map(([x, z]) => [x, HALKA_Y, z])], boy: 0.9, renk: '#ffb868', parlak: 0.06 },
    { tur: 'isin', yerler: [[14.9, 22.5, -9], [14.9, 27.3, -3.7], [14.9, 22.5, 3], [14.9, 27.3, 7.4]], yon: GUN, boyut: [1.3, 2.8], uzun: 30, renk: '#fff0d4', parlak: 0.07 },
    { tur: 'toz', kutu: [-14, 0.5, -20, 14, 28, 24], n: 900, renk: '#ffe2b0' },
  ],
  bilgi: [
    { baslik: 'Dört granit sütun', metin: 'Yanlardaki pencereli büyük duvarları dört yekpare granit sütun taşır. Kaynaklar birinin İstanbul’da Kıztaşı yakınından, birinin İskenderiye’den gemiyle, birinin Baalbek’ten, birinin de saray bahçesinden getirildiğini yazar.', yer: [11.6, 2.6, 4.6], duzey: 'belgeli', kaynak: [{ ad: 'Sai Mustafa Çelebi, Tezkiretü’l-bünyân (16. yüzyıl sonu)' }, { ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }], menzil: 15 },
    { baslik: 'Kubbedeki ayet', metin: 'Kubbenin yazısını Sinan’ın anılarına göre Hattat Hasan Karahisarî yazdı; bazı kaynaklar ise hocası Ahmed Karahisarî’yi anar. Seçilen ayet göklerden söz eder: “Muhakkak ki zâil olmasınlar diye gökleri ve yeri tutan Allah’tır.” Bugünkü yazı ve bezeme sonraki onarımlardan geçti; buradaki temsilîdir.', yer: [0.4, 3.0, 2.2], duzey: 'belgeli', kaynak: [{ ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }, { ad: 'Kur’an, Fâtır 41' }], menzil: 13 },
    { baslik: 'Az çini, çok taş', metin: 'Çini yalnız mihrabın çevresinde ve bazı pencerelerin üstünde kullanıldı. Fil ayakları ve duvarlar düzgün kesme taşın yalın yüzeyi olarak bırakıldı; minber de sade tutuldu.', yer: [-5.0, 3.0, -25.2], duzey: 'belgeli', kaynak: [{ ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }], menzil: 14 },
    { baslik: 'Renkli revzenler', metin: 'Kıble duvarındaki pencerelerin alçı şebekelerine renkli cam yerleştirildi. Evliya Çelebi bu camları Sarhoş İbrahim adlı bir ustanın yaptığını yazar.', yer: [3.4, 3.2, -24.6], duzey: 'tahmin', kaynak: [{ ad: 'Evliya Çelebi, Seyahatnâme, 1. kitap' }, { ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }], menzil: 14 },
    { baslik: 'Kandil halkaları', metin: 'Eski fotoğraflarda, uzun zincirlerle baş hizasının biraz üstüne indirilmiş halkalar ve onlara dizili cam yağ kandilleri görülür. 1557’deki sayıları ve biçimleri bilinmiyor; buradakiler temsilîdir.', yer: [6.0, 2.5, -5.4], duzey: 'tahmin', kaynak: [{ ad: 'Abdullah Biraderler, Süleymaniye Camii’nin içi, 1880’ler (fotoğraf)' }], menzil: 12 },
  ],
  gez: { baslangic: [-1.2, 23, 180, 0], alan: [-28, -27.5, 28, 27.6], adim: 0.25, tavan: 3.3 },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    'suleymaniye-ic': { yol: [{ p: [1.0, 3.0, 25.5], b: [-1.5, 6.4, 0], a: 52 }, { p: [5.9, 2.2, 6.6], b: [-1.4, 6.9, -14], a: 52 }, { p: [6.2, 9.5, 17.2], b: [-2.6, 19, -10], a: 55 }, { p: [2.2, 15.5, 16.6], b: [-1.6, 41, -7], a: 55 }], sure: 46, gelis: 7, dar: [{ p: [1.0, 3.0, 25.5], b: [0, 7, 0], a: 58 }, { p: [5.4, 2.2, 7.4], b: [1.7, 8.2, -13], a: 62 }, { p: [5, 9.5, 17.2], b: [0, 19, -10], a: 60 }, { p: [1.6, 15, 16.6], b: [0, 41, -7], a: 60 }] },
  },
  ses: { yanki: 0.8, kalabalik: 0.3, ilahi: 0 },
  belge: { ozet: 'Yapının ölçüleri bugün ayakta olan camiden ve ölçülü çizimlerden alındı. Yapım süreci günü gününe tutulan masraf defterlerinden bilinir.', duzey: 'belgeli', kaynaklar: [{ ad: 'Ömer Lütfi Barkan, Süleymaniye Cami ve İmareti İnşaatı (1550–1557), 1972–1979' }, { ad: 'Gülru Necipoğlu, The Age of Sinan, 2005' }, { ad: 'Yavuz Sezer, Süleymaniye Camii ve Külliyesi, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/suleymaniye-camii-ve-kulliyesi-312.pdf' }], temsili: ['Kalem işi, kubbe göbeği ve halı düzeni (ilk bezeme sonraki onarımlarda değişti)', 'Kandil halkalarının sayısı ve biçimi', 'Vaaz kürsüsünün, mahfillerin tam yeri', 'Kişiler, giysiler ve günün saati'] },
};
