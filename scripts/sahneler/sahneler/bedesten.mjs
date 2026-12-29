// Cevahir (İç) Bedesteni, 1890 dolayları (1894 depreminden önce). İç mekân. X doğu, −Z kuzey; salonun ortası (0, 0), döşeme 0.
// 5 × 3 göz, adım 9,28 × 9,633; sekiz ayak x = ±4,64 ve ±13,92, z = ±4,817; dört dolap adası (±9,28, ±4,817). Kapılar: kuzey, güney (x = 0), doğu (z = 0).
import { rastgele, dizi } from '../ortak.mjs';
const T = { x: -27, z: 5, r: 180, y: 0 }, f = rastgele(1890);          // hazır kabuğun yerel ekseni → sahne
const IX = 9.28, IZ = 4.817, AU = 1.74, AH = 0.66, SEKI = 0.35;
// Ada gözleri: [sx, sz, yüz (+1 güneye, −1 kuzeye bakar), göz (−1 batı, +1 doğu), model, satıcının modeldeki yeri]
const GOZ = [
  [-1, 1, -1, -1, '#bedesten/silah', 0], [-1, 1, -1, 1, '#bedesten/antika', 0.3], [-1, -1, 1, -1, '#bedesten/hali', -0.62], [-1, -1, 1, 1, '#bedesten/mucevher', -0.68],
  [1, 1, -1, -1, '#bedesten/silah-2', 0], [1, 1, -1, 1, '#bedesten/hali-2', 0.85], [1, -1, 1, -1, '#bedesten/kitap', -0.72], [1, -1, 1, 1, '#bedesten/antika-2', 0.3],
  [-1, 1, 1, -1, '#bedesten/kitap', -0.72], [-1, 1, 1, 1, '#bedesten/hali-2', 0.85], [1, 1, 1, -1, '4/carsi-dukkan/dolap-bez', 0.3], [1, 1, 1, 1, '#bedesten/antika', 0.3],
  [-1, -1, -1, -1, '4/carsi-dukkan/dolap-bez', 0.3], [-1, -1, -1, 1, '4/carsi-dukkan/kapali-a', null], [1, -1, -1, -1, '#bedesten/silah', 0], [1, -1, -1, 1, '#bedesten/hali', -0.62],
].map(([sx, sz, y, g, m, otur]) => ({ m, x: sx * IX + g * AU, z: sz * IZ + y * AH, r: y > 0 ? 0 : 180, y, otur, yeni: m[0] === '#' }));
/** Göz önünde yer: u modelin sağına, v önüne. */
const on = (g, u, v) => [g.x + g.y * u, g.z + g.y * v];
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const satici = GOZ.filter((g) => g.otur != null).map((g) => { const [x, z] = on(g, g.otur, g.yeni ? 0.34 : 0.2); return [x, z, (g.r + f.ara(-16, 16) + 360) % 360, g.yeni ? SEKI + 0.03 : SEKI]; });
// Kapı önü sokaklarında açık dükkânlar (Kapalıçarşı kitinin kendi dizimi): [tip, x, y, z, r]
const SOKAK = [
  ['bakirci-2', 0.56, 0.81, 23.52, 190.3], ['bakirci', -3.07, 0.9, 24.18, 190.3], ['camci-kandil', 4.18, 0.72, 22.87, 190.3], ['bakirci-2', 3.38, 0.58, 18.44, 10.3], ['camci-kandil', -3.87, 0.76, 19.75, 10.3],
  ['attar', 34.17, -0.55, 1.94, 285.7], ['bakirci-2', 33.16, -0.66, -1.67, 285.7], ['kapali-a', 35.18, -0.44, 5.56, 285.7], ['halici', 35.44, -0.82, -5.11, 189.5], ['yorganci', 29.84, -0.43, 3.16, 105.7], ['kumasci-2', 27.31, -0.69, -5.78, 106.2],
  ['halici', -1.84, -0.92, -27.32, 12.4], ['kapali-b', 1.95, -1.02, -28.15, 12.4], ['kumasci-2', -5.62, -0.83, -26.49, 12.4], ['halici', 2.91, -0.88, -23.75, 192.4], ['yorganci', -4.66, -0.69, -22.09, 192.4],
];
const AZ = 187, YUK = 26, d2 = Math.PI / 180, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)]; // güneş ışığının gidiş yönü
const MZ = [2.3, 0.1]; // müzayedenin ortası: güney penceresinden inen ışığın düştüğü yer
const halka = (n, r0, r1, a0, a1) => dizi(n, (i) => { const a = ((a0 + ((a1 - a0) * (i + 0.5)) / n + f.ara(-6, 6)) * Math.PI) / 180, r = f.ara(r0, r1), x = MZ[0] + Math.sin(a) * r, z = MZ[1] + Math.cos(a) * r; return [x, z, bak(x, z, MZ[0], MZ[1]) + f.ara(-14, 14)]; });
const musteri = (i, ...L) => L.map(([u, v, d = 0]) => { const g = GOZ[i], [x, z] = on(g, u, v); return [x, z, g.r + 180 + d]; });
export default {
  id: 'bedesten', ad: 'Cevahir Bedesteni', tarih: '1890 dolayları', odak: [-5, 0], yaricap: 16, yakinMenzil: 60, ortaMenzil: 90,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 22, renk: '#ffe0b0' }, siddet: 1.6, pozlama: 1.6, ic: true, titresim: 0, sis: { renk: '#2a2016', uzak: 170 } },
  zemin: null,
  yapilar: () => [
    { m: '#bedesten/kabuk', ...T, modul: false, lod: 'yakin' },
    ...['sokak-d', 'sokak-d2', 'sokak-g', 'sokak-k'].map((a) => ({ m: `#bedesten/${a}`, ...T, modul: false, lod: 'yakin' })),
    ...GOZ.map((g) => ({ m: g.m, x: g.x, y: 0, z: g.z, r: g.r, modul: false, lod: 'yakin' })),
    ...SOKAK.map(([t, x, y, z, r]) => ({ m: `4/carsi-dukkan/${t}`, x, y, z, r, modul: false, lod: 'orta' })),
    { m: '#bedesten/sergi', x: MZ[0] + 0.1, y: 0, z: MZ[1] - 0.2, r: 78, modul: false, gecilir: true },
  ],
  esya: () => [
    // Ayaklarda asılı silah takımları, galeri korkuluğundan sarkan halılar
    ...[[-13.92, IZ, 180], [-4.64, IZ, 180], [4.64, IZ, 180], [-13.92, -IZ, 0], [-4.64, -IZ, 0], [4.64, -IZ, 0]].map(([x, z, r]) => ({ m: '#bedesten/takim', x, y: 3.0, z: z + (r ? -0.77 : 0.77), r, golgesiz: false })),
    ...[[-16.2, 12.86, 180, 0], [-12.1, 12.86, 180, 1], [-6.3, 12.86, 180, 1], [6.4, 12.86, 180, 0], [12.2, 12.86, 180, 1], [-15.9, -12.86, 0, 1], [-7.1, -12.86, 0, 0], [7.2, -12.86, 0, 1], [15.8, -12.86, 0, 0], [21.02, -6.9, 270, 1], [21.02, 6.8, 270, 0]].map(([x, z, r, k]) => ({ m: k ? '#bedesten/hali-sarkan' : '#bedesten/hali-sarkan-2', x, y: 4.27, z, r, golgesiz: false })),
    { m: '@4-hali', x: -5.6, y: 0, z: 2.95, r: 96 }, { m: '@4-hali', x: 13.4, y: 0, z: -2.9, r: 84 },
    { m: '@4-ibrik', x: 5.5, y: 0, z: 3.0, r: 30 }, { m: '@4-rahle', x: 11.8, y: 0, z: -3.0, r: 12 },
    { m: '@0-kedi-uyuyan', x: -11.9, y: 0, z: -3.05, r: 60 },
  ],
  aksesuar: {
    kilic: { sekil: 'kilic', kemik: 'elSag' }, tufek: { sekil: 'tufek', kemik: 'elSag' }, fincan: { sekil: 'fincan', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' }, tepsi: { sekil: 'tepsi', kemik: 'elSag' },
    kavuk: { sekil: 'kavuk', kemik: 'bas' }, cuval: { sekil: 'cuval', kemik: 'sirt' }, baston: { sekil: 'baston', kemik: 'elSag' },
  },
  kalabalik: () => [
    { ad: 'saticilar', kim: ['4-dilenci'], yerler: satici.filter((_, i) => i % 3 !== 1), yap: 'dur', renk: '#d8c8b0' },
    { ad: 'saticilar-2', kim: ['4-dilenci'], yerler: satici.filter((_, i) => i % 3 === 1), yap: 'is', renk: '#c9d2c4', aksesuar: ['kavuk'] },
    { ad: 'dellal', kim: ['4-kurt-arnavut-tasra'], yerler: [[MZ[0], MZ[1], 268]], yap: 'is', aksesuar: ['kilic'] },
    { ad: 'mezat', kim: ['4-efendi', '4-esnaf', '4-rum-erkek', '4-ermeni-erkek', '4-yahudi-erkek', '4-pera-ziyaretci', '4-softa'], yerler: halka(12, 1.9, 3.0, 20, 340), yap: 'dur' },
    { ad: 'oturan', kim: ['4-kahve-musterisi'], yerler: [[-13.0, 2.9, 200], [-6.0, -2.7, 20], [6.2, 2.8, 170]], yap: 'is' },
    { ad: 'musteri', kim: ['4-efendi', '4-hanim', '4-musluman-kadin-ferace', '4-pera-ziyaretci', '4-frenk-kadin', '4-hamal', '4-alim', '4-softa'], yerler: [...musteri(0, [0.55, 1.35, 12], [1.2, 1.5, 24]), ...musteri(3, [0.3, 1.45, -8], [-0.4, 1.7, 14]), ...musteri(2, [0.3, 1.6, 10]), ...musteri(4, [0.2, 1.5]), ...musteri(6, [-0.5, 1.4, 5], [0.4, 1.6, -18]), ...musteri(8, [0.1, 1.5, 6]), ...musteri(11, [0.3, 1.5, -6]), ...musteri(14, [0.2, 1.5, 8])], yap: 'dur' },
    { ad: 'gezenler', kim: ['4-efendi', '4-musluman-kadin-carsaf', '4-esnaf', '4-alim', '4-rum-erkek', '4-hanim', '4-yahudi-erkek'], n: 9, yol: [[-21, -1.6], [-14, -0.9], [-2, -2.6], [6, -2.4], [13, -0.6], [20, 0.6]], yay: 0.7, dongu: 'gitgel', hiz: 0.7 },
    // Duvar sedirlerinde bağdaş kuranlar
    { ad: 'sedir', kim: ['4-dilenci'], yerler: [[-16.3, 13.72, 176], [-11.4, 13.72, 188], [-6.6, 13.72, 170], [6.5, 13.72, 184], [11.6, 13.72, 175], [-15.8, -13.72, 6], [-6.8, -13.72, -8], [3.4, -13.72, 4], [12.0, -13.72, -5], [21.9, 4.4, 266], [21.9, -5.2, 275], [-21.9, 3.9, 92], [-21.9, -4.2, 86]].map(([x, z, r]) => [x, z, r, 0.48]), yap: 'dur', renk: '#cfc6b6' },
    { ad: 'kahveci', kim: ['4-kahveci'], yerler: [[-2.2, -2.7, 62]], yap: 'dur' },
    { ad: 'hamallar', kim: ['4-hamal-yuklu'], n: 2, yol: [[-19.5, 9.6], [-8, 9.3], [8, 9.7], [19.5, 9.4]], yay: 0.4, dongu: 'gitgel', hiz: 0.8 },
    { ad: 'yan-nef', kim: ['4-esnaf', '4-hanim', '4-ermeni-erkek', '4-musluman-kadin-carsaf', '4-softa'], n: 7, yol: [[-19.8, -9.8], [-8, -9.2], [6, -10], [19.8, -9.3]], yay: 0.8, dongu: 'gitgel', hiz: 0.65 },
    { ad: 'yan-nef-g', kim: ['4-efendi', '4-rum-erkek', '4-musluman-kadin-ferace'], n: 5, yol: [[19.6, 9.0], [7, 10.1], [-6, 9.3], [-19.6, 10]], yay: 0.7, dongu: 'gitgel', hiz: 0.6 },
    // Kapıların ardındaki çarşı sokaklarından geçenler
    { ad: 'sokak-dogu', kim: ['4-hamal', '4-efendi', '4-hanim', '4-esnaf'], n: 6, yol: [[29.6, 7.5, -0.5], [30.8, 1, -0.5], [32.4, -6.5, -0.55]], yay: 0.8, dongu: 'gitgel', hiz: 0.8 },
    { ad: 'sokak-guney', kim: ['4-esnaf', '4-musluman-kadin-ferace', '4-hamal'], n: 4, yol: [[-5, 21.9, 0.85], [0, 21.1, 0.8], [5, 20.3, 0.7]], yay: 0.6, dongu: 'gitgel', hiz: 0.7 },
    { ad: 'sokak-kuzey', kim: ['4-rum-erkek', '4-softa', '4-hanim'], n: 4, yol: [[-6, -24.4, -0.8], [0, -25.6, -0.95], [4, -26.4, -1.0]], yay: 0.6, dongu: 'gitgel', hiz: 0.7 },
  ],
  isikler: [
    // Yüksek pencerelerden giren gök ışığı (pencere içindeki yumuşak kaynak) ve sıvadan seken dolgu
    ...[-2, -1, 0, 1, 2].flatMap((i) => [[i * 9.28, 7.3, 13.6], [i * 9.28, 7.3, -13.6]]).map((yer) => ({ yer, guc: 420, renk: '#ffeacc', r: 0.55 })),
    ...[-1, 0, 1].flatMap((j) => [[21.8, 7.3, j * 9.63], [-21.8, 7.3, j * 9.63]]).map((yer) => ({ yer, guc: 380, renk: '#ffeacc', r: 0.55 })),
    ...[-2, -1, 0, 1, 2].map((i) => ({ yer: [i * 9.28, 6.6, 0], guc: 300, renk: '#ffe0b4', r: 1.2 })),
  ],
  hava: [
    { tur: 'isin', yerler: [-18.56, 0, 18.56].map((x) => [x, 7.6, 15.2]), yon: GUN, boyut: [0.95, 0.95], uzun: 17.2, renk: '#ffe6c0', parlak: 0.22 },
    { tur: 'isin', yerler: [-9.28, 9.28].map((x) => [x, 7.6, 15.2]), yon: GUN, boyut: [0.95, 0.95], uzun: 10.6, renk: '#ffe6c0', parlak: 0.22 },
    { tur: 'toz', kutu: [-22, 0.6, -10, 22, 7.6, 14], n: 900, renk: '#ffdca0' },
  ],
  bilgi: [
    { baslik: 'On beş kubbe', yer: [0, 3.2, 0], menzil: 16, duzey: 'belgeli', metin: 'Salonun içi kabaca 43 × 29 metredir. İki sıra hâlinde sekiz ayak, on beş tuğla kubbeyi taşır. Fatih Sultan Mehmed’in yaptırdığı bu bina, çevresinde büyüyen Kapalıçarşı’nın çekirdeğidir.', kaynak: [{ ad: 'W. Müller-Wiener, Bildlexikon zur Topographie Istanbuls (1977), s. 346–348' }, { ad: 'Büyük İstanbul Tarihi, “İstanbul’un Bedestenleri”', url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbulun-bedestenleri-197.pdf' }] },
    { baslik: 'Silah satıcıları', yer: [-11.02, 2.2, 3.7], menzil: 13, duzey: 'belgeli', metin: 'İtalyan yazar Edmondo De Amicis 1870’lerde burayı çarşıdan çok müzeye benzetti. Duvarlarda yatağanlar, çakmaklı tüfekler, Arnavut tabancaları ve kalkanlar asılıydı; yaşlı satıcılar mallarının ortasında bağdaş kurmuş otururdu.', kaynak: [{ ad: 'Edmondo De Amicis, Constantinople (İngilizce çeviri), I. cilt, “The Great Bazâr”', url: 'https://www.gutenberg.org/ebooks/51728' }] },
    { baslik: 'Şehrin kasası', yer: [-6.6, 2.0, -13.4], menzil: 14, duzey: 'belgeli', metin: 'Kalın duvarların içindeki mahzenler kasa yerine geçerdi. Tüccar parasını, mücevherini ve belgelerini kira karşılığında burada saklatırdı.', kaynak: [{ ad: 'Büyük İstanbul Tarihi, “İstanbul’un Bedestenleri” (H. İnalcık ve S. Eyice’den)', url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbulun-bedestenleri-197.pdf' }, { ad: 'Çelik Gülersoy, Kapalı Çarşının Romanı (1979)' }] },
    { baslik: 'Çatı altından gelen ışık', yer: [9.28, 5.4, 12.6], menzil: 18, duzey: 'belgeli', metin: 'Gün ışığı yalnız çatının hemen altındaki küçük pencerelerden girerdi. İçerisi loş olduğu için bedesten günde ancak birkaç saat açık kalır, bütün çarşının kapıları da gün batmadan bir saat önce kilitlenirdi. Yangın korkusuyla tütün de içilmezdi.', kaynak: [{ ad: 'Edwin A. Grosvenor, Constantinople, II (1895), s. 750–764' }, { ad: 'Çelik Gülersoy, Story of the Grand Bazaar (1980)' }] },
    { baslik: 'Dört kapı', yer: [21.9, 3.5, 0], menzil: 14, duzey: 'belgeli', metin: 'Bedestenin her cephesinde bir kapı vardı: Sahaflar, Takkeciler, Kuyumcular ve Zenneciler. Bu kapı Kuyumcular tarafına, Kapalıçarşı’nın sokaklarına açılır.', kaynak: [{ ad: 'W. Müller-Wiener, Bildlexikon zur Topographie Istanbuls (1977), s. 346–348' }] },
  ],
  gez: { baslangic: [-17.5, 0.9, 88, 0.02], alan: [-22.3, -16.2, 25.6, 16.2], adim: 0.2, tavan: 3.0 },
  pisir: { boy: 3072, ornek: 24 },
  cekim: {
    bedesten: { yol: [{ p: [-20.5, 2.6, 1.6], b: [2, 2.7, 0.8], a: 46 }, { p: [-17.6, 1.8, 0.7], b: [2, 2.4, 1.2], a: 46 }, { p: [-13.2, 1.8, 0.2], b: [3, 2.2, 1.0], a: 46 }], sure: 40,
      dar: [{ p: [-12.5, 2.4, 1.2], b: [2.3, 2.6, 0.3], a: 52 }, { p: [-8.6, 1.8, 0.4], b: [2.3, 2.1, 0.2], a: 52 }] },
  },
  ses: { kalabalik: 0.45, yanki: 0.35 },
  belge: {
    ozet: 'Kapalıçarşı’nın ortasındaki İç (Cevahir) Bedesten, 1894 depreminden birkaç yıl önce. Yapının ölçüsü, sekiz ayağı, on beş kubbesi, yüksek pencereleri ve ahşap galerisi kaynaklara dayanır; dükkânların dizilişi ve insanlar temsilîdir.',
    duzey: 'tahmin',
    kaynaklar: [
      { ad: 'Büyük İstanbul Tarihi, “İstanbul’un Bedestenleri”', url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbulun-bedestenleri-197.pdf' },
      { ad: 'Çelik Gülersoy, Kapalı Çarşının Romanı (1979)' },
      { ad: 'W. Müller-Wiener, Bildlexikon zur Topographie Istanbuls (1977), s. 346–348' },
      { ad: 'Edwin A. Grosvenor, Constantinople, II (1895), s. 750–764' },
      { ad: 'Edmondo De Amicis, Constantinople, I (İngilizce çeviri)', url: 'https://www.gutenberg.org/ebooks/51728' },
    ],
    temsili: ['Dolap dükkânların yeri, ölçüsü ve malları', 'Satıcılar, müşteriler ve hamallar', 'Dellalın kılıç satışı: Sandal Bedesteni çevresinde mezat yapıldığı bilinir, buradaki satış kurgudur', 'Kapıların ardındaki sokakların dükkânları', 'Batıdaki Zenneciler Kapısı modelde kapalıdır'],
  },
};
