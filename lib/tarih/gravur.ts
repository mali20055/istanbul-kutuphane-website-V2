// Altın gravür haritanın kurgusu (K-88): her harita anında hangi yıl, kamera nereden bakar, ne zaman ne yükselir, hangi
// levha ne zaman gelir. Saniyeler anlatım klibinin saatidir (sessizde aynı sıra daha hızlı akar). Zamanlar kliplerdeki
// duraklardan okundu; klip yeniden üretilirse gözden geçirilmeli. Saf veri; three yüklemez, birim testli.
import { ERAS, type EraId } from './atlas';
import { MARKS, VIEWS, type LatLon, type LayerId, type MapView, type MarkId, type Stage, type ViewId } from './film';

/** Evlerin semtleri; sırası gölgelendiricideki uEv dizisinin sırası. `agac`: bütün karadaki ağaçların yoğunluğu. */
export const SEMTLER = ['akropol', 'severus', 'konstantin', 'theodosius', 'galata', 'pera', 'asya', 'kalkhedon', 'uskudar', 'eyup', 'dis', 'agac'] as const;
export type Semt = (typeof SEMTLER)[number];

/** Yapıların yatay ve dikey büyütmesi: harita ölçeğinde seçilsinler (sayfada “yapılar büyütülmüş” yazar). */
export const OLCEK: Record<string, readonly [number, number]> = {
  fatih: [2.7, 2.7],
  ayasofya: [2.4, 2.4],
  eskisaray: [1.05, 2.4],
  bedesten: [2.6, 2.6],
  topkapi: [1.1, 2.6],
  yedikule: [1.15, 2.4],
  galatakulesi: [2.2, 2.6],
  hipodrom: [1.06, 1.5],
  konstantin: [3.4, 3.4],
  milion: [3, 3],
  forum: [1.1, 2.4],
  suleymaniye: [2, 2.3],
  sultanahmet: [1.9, 2.2],
  yenicami: [2, 2.3],
  bayezid: [2.1, 2.4],
  sehzade: [2, 2.3],
  mihrimah: [2.2, 2.4],
  eyup: [2.4, 2.6],
  dolmabahce: [1.25, 2.2],
  haydarpasa: [1.8, 2.3],
  sirkeci: [1.6, 2.2],
  galatakoprusu: [1, 1.8],
  rumelihisari: [1.3, 2],
  anadoluhisari: [1.9, 2.3],
};
/** Ayak izinde ev bulunmayan yapılar ve ölçü alınacak yılları. */
export const KOYLU: readonly (readonly [string, number])[] = [
  ['fatih', 1475],
  ['ayasofya', 1600],
  ['eskisaray', 1475],
  ['bedesten', 1475],
  ['topkapi', 1600],
  ['yedikule', 1475],
  ['galatakulesi', 1475],
  ['hipodrom', 550],
  ['konstantin', 400],
  ['forum', 400],
  ['suleymaniye', 1600],
  ['sultanahmet', 1650],
  ['yenicami', 1700],
  ['bayezid', 1600],
  ['sehzade', 1600],
  ['mihrimah', 1600],
  ['eyup', 1900],
  ['dolmabahce', 1900],
  ['sirkeci', 1900],
  ['haydarpasa', 1912],
];

/** Kamera durağı: görülecek alanın ortası, eni ve boyu (m), kameranın durduğu yön (pusula; 180 güney), yükselişi (°). */
export interface Bakis {
  t: number;
  c: LatLon;
  w: number;
  h: number;
  yon: number;
  egim: number;
}
export interface Yazi {
  key: string;
  ll: LatLon;
  ad: string;
  alt?: string;
  t: number;
  /** Bu saniyede kalkar. */
  son?: number;
  /** `yer`: levha (varsayılan) · `su`: denizin ve yakanın üstünde çizgisiz ad */
  tur?: 'yer' | 'su';
  /** Levha bu yapının tepesinde durur. */
  yapi?: string;
  pick?: string;
  sel?: boolean;
}
export interface YapiAn {
  id: string;
  /** Hâlin yılı (yoksa anın yılı). */
  yil?: number;
  t: number;
  son?: number;
}
export type SurAd = 'kara' | 'blakherna' | 'deniz' | 'galata' | 'akropol' | 'severus' | 'konstantin';
export interface Kurgu {
  yil: number;
  bak: readonly Bakis[];
  /** Semt yoğunlukları: dönemin varsayılanının üstüne yazar. [yoğunluk, saniye] */
  ev?: Partial<Record<Semt, readonly [number, number]>>;
  yapi?: readonly YapiAn[];
  /** Surların çizilme saniyesi; `son`: yıkılma. Varsayılan: anın katmanları (film.ts), 0. */
  sur?: Partial<Record<SurAd, { t: number; son?: number; sure?: number }>>;
  hat?: Partial<Record<string, { t: number; sure?: number }>>;
  /** film.ts işaretlerinin saniyeleri (yazılmayan işaret sırayla gelir). */
  isaret?: Partial<Record<MarkId, number>>;
  /** İşaretin levhası bu yapının tepesine konur. */
  tepe?: Partial<Record<MarkId, string>>;
  ek?: readonly Yazi[];
  gece?: boolean;
  /** Gecede bir an aydınlanma (sn). */
  isik?: number;
  gemi?: 'kurekli' | 'vapur';
  /** Kamera bu saniyeler arasında bulutun içinden geçer: [kapanır, açılır, biter]. */
  bulut?: readonly [number, number, number];
}

const bak = (t: number, v: ViewId | readonly [number, number, number, number?], yon: number, egim: number): Bakis => {
  const m: MapView = typeof v === 'string' ? VIEWS[v] : { c: [v[0], v[1]], w: v[2], h: v[3] ?? v[2] * 0.68 };
  return { t, c: m.c, w: m.w, h: m.h, yon, egim };
};
const su = (key: string, lat: number, lon: number, ad: string, t: number, son?: number): Yazi => ({ key: `su:${key}`, ll: [lat, lon], ad, t, son, tur: 'su' });

const KURGU: Record<string, Kurgu> = {
  // --- Açılış: boğazın bütünü → Karadeniz ağzı → en dar yer → yarımada
  ucus: {
    yil: -7000,
    bulut: [0.9, 1.5, 4.6],
    bak: [bak(0, [41.11, 29.05, 22000, 30000], 180, 62), bak(3.6, [41.195, 29.1, 11000], 168, 36), bak(7.6, [41.086, 29.06, 3900], 150, 30), bak(11.6, [41.022, 28.99, 11500], 176, 40)],
    ek: [
      su('karadeniz', 41.265, 29.13, 'Karadeniz', 1.6),
      su('marmara', 40.935, 28.95, 'Marmara Denizi', 2.4),
      { key: 'dar', ll: [41.0846, 29.0613], ad: 'En dar yer', alt: '~700 metre', t: 6.4, son: 10.6 },
      su('avrupa', 41.058, 28.985, 'Avrupa', 9.9),
      su('asya', 41.035, 29.055, 'Asya', 10.3),
    ],
  },
  sahne: {
    yil: -7000,
    bak: [bak(0, 'yarimada', 180, 46), bak(4.6, [41.02, 28.965, 7200], 168, 40), bak(9.6, [41.014, 28.945, 7600], 238, 34), bak(14.5, [41.012, 28.94, 7000], 262, 27)],
    ek: [su('halic', 41.0325, 28.9515, 'Haliç', 4.4), su('bogaz', 41.036, 29.0115, 'Boğaz', 5.7), su('marmara', 40.991, 28.972, 'Marmara', 7.1), { key: 'kara', ll: [41.0135, 28.9225], ad: 'Kara cephesi', alt: 'karaya açık tek yan', t: 9.4 }],
  },
  // --- I. Tarih öncesi
  fikirtepe: {
    yil: -6000,
    bak: [bak(0, 'kalkhedon', 205, 36), bak(4.5, [40.993, 29.045, 3800], 212, 30), bak(13, [40.994, 29.043, 3600], 232, 28), bak(18.5, 'kalkhedon', 200, 38)],
    isaret: { fikirtepe: 1.4, yenikapi: 17.6 },
  },
  lygos: { yil: -1000, bak: [bak(0, 'akropol', 160, 32), bak(9, 'akropol', 138, 28), bak(22, [41.0118, 28.983, 1700], 112, 27)], isaret: { lygos: 4.9 } },
  // --- II. Byzantion
  kalkhedon: {
    yil: -665,
    bak: [bak(0, 'kalkhedon', 185, 44), bak(7.5, [40.986, 29.027, 3000], 168, 30), bak(15, [40.987, 29.025, 2900], 150, 29), bak(20, [41.006, 28.995, 4300], 132, 28)],
    isaret: { kalkhedon: 9.6, byzantion: 20.2 },
    ev: { kalkhedon: [0.5, 8], akropol: [0.4, 20] },
  },
  akropol: { yil: -560, bak: [bak(0, 'akropol', 205, 34), bak(5, 'akropol', 226, 29), bak(12.5, [41.0095, 28.98, 1600], 246, 29)], sur: { akropol: { t: 5.4, sure: 4 } }, isaret: { milion: 13 } },
  korler: { yil: -560, bak: [bak(0, 'kalkhedon', 158, 34), bak(8.5, [40.99, 29.02, 3600], 128, 24), bak(18.5, [41.0, 29.005, 5400], 118, 24)], isaret: { kalkhedon: 9.5, byzantion: 19.9 } },
  // --- III. Pers köprüsü
  dareios: {
    yil: -513,
    bak: [bak(0, [41.05, 29.05, 13500], 128, 34), bak(7, [41.075, 29.066, 7000], 106, 28), bak(12.5, [41.0846, 29.061, 3000], 96, 25)],
    ek: [su('asya', 41.0825, 29.0735, 'Asya', 9.8), su('avrupa', 41.086, 29.035, 'Avrupa', 10.5), su('bogaz', 41.0795, 29.061, 'Boğaz', 14)],
  },
  'orta-nokta': {
    yil: -513,
    bak: [bak(0, 'herodot', 180, 58), bak(8.5, [41.12, 29.06, 13000, 15000], 172, 46), bak(13.5, [41.091, 29.06, 4300], 158, 32), bak(22.5, [41.086, 29.058, 2900], 118, 28)],
    hat: { herodot: { t: 1.2, sure: 6.5 } },
    isaret: { byzantion: 1.4, hieron: 2.8, orta: 9.4 },
    ek: [{ key: 'hermaion', ll: [41.0847, 29.0561], ad: 'Hermaion burnu', alt: 'bugün Rumelihisarı', t: 21.4 }],
  },
  // --- IV. Klasik dönem
  bugday: {
    yil: -450,
    bak: [bak(0, [41.04, 29.0, 13500], 188, 42), bak(4.5, [41.016, 28.984, 4600], 200, 32), bak(13.5, [41.175, 29.085, 11000], 176, 36), bak(21, 'bogaz', 180, 50)],
    isaret: { byzantion: 3.8, hieron: 14.2, khrysopolis: 20.8 },
    ek: [su('karadeniz', 41.262, 29.13, 'Karadeniz', 13.4)],
  },
  hekate: {
    yil: -340,
    bak: [bak(0, 'yarimada', 246, 30), bak(7, [41.0115, 28.975, 3000], 262, 22), bak(15, [41.0115, 28.98, 2100], 276, 22)],
    isaret: { byzantion: 3.8 },
    gece: true,
    isik: 13.7,
  },
  'gecis-parasi': {
    yil: -300,
    bak: [bak(0, [41.045, 29.02, 10500], 190, 40), bak(5, [41.0255, 29.012, 3000], 236, 29), bak(13.5, [41.012, 28.987, 3200], 122, 28), bak(24, [41.03, 29.005, 7600], 172, 38)],
    isaret: { khrysopolis: 5, byzantion: 13.7 },
  },
  // --- V. Roma
  'severus-sur': {
    yil: 205,
    bak: [bak(0, 'severus', 205, 36), bak(9, 'severus', 216, 31), bak(14.8, [41.0066, 28.976, 1700], 236, 30), bak(19.5, [41.0095, 28.974, 2800], 258, 32)],
    sur: { akropol: { t: 0, son: 2.8 }, severus: { t: 19.2, sure: 3.4 } },
    yapi: [{ id: 'hipodrom', yil: 390, t: 14.4 }],
    isaret: { hipodrom: 14.8 },
    tepe: { hipodrom: 'hipodrom' },
    ev: { akropol: [0.55, 10], severus: [0.5, 11] },
  },
  augusta: {
    yil: 212,
    bak: [bak(0, 'severus', 232, 32), bak(6, [41.0098, 28.977, 2300], 214, 29), bak(14, 'severus', 190, 31)],
    yapi: [{ id: 'hipodrom', yil: 390, t: 0 }],
    isaret: { hipodrom: 1.2 },
    tepe: { hipodrom: 'hipodrom' },
    ek: [{ key: 'augusta', ll: [41.0118, 28.9822], ad: 'Augusta Antonina', alt: 'bir süreliğine', t: 5.6 }],
  },
  khrysopolis: {
    yil: 324,
    bak: [bak(0, 'sehir', 195, 42), bak(7, [41.011, 28.98, 3600], 214, 32), bak(13, [41.025, 29.014, 3200], 228, 28), bak(19.5, 'sehir', 190, 40)],
    yapi: [{ id: 'hipodrom', yil: 390, t: 0 }],
    isaret: { byzantion: 7.8, khrysopolis: 13.6 },
  },
  // --- VI. Yeni Roma
  mizrak: {
    yil: 326,
    bak: [bak(0, 'severus', 200, 34), bak(6, 'konstantin', 206, 40), bak(11, [41.0135, 28.944, 4200], 232, 30), bak(20.5, 'konstantin', 196, 42)],
    sur: { severus: { t: 0 }, konstantin: { t: 9.6, sure: 8 } },
    yapi: [{ id: 'hipodrom', yil: 390, t: 0 }],
    ek: [
      { key: 'konstantin', ll: [41.0103, 28.9385], ad: 'Konstantin suru', alt: '324', t: 20.4 },
      { key: 'severus', ll: [41.011, 28.9705], ad: 'Severus suru', t: 21.2 },
    ],
  },
  // --- VIII. Kuşatmalar
  ordular: {
    yil: 717,
    bak: [bak(0, 'yarimada', 200, 40), bak(7.5, 'sehir', 186, 46), bak(13.5, [41.0, 28.965, 8800], 172, 38), bak(19.5, [41.03, 28.97, 9800], 196, 42), bak(25, [41.012, 28.95, 8600], 216, 36)],
    yapi: [{ id: 'ayasofya', t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'konstantin', t: 0 }],
    hat: { ordular0: { t: 8.9 }, ordular1: { t: 10.2 }, ordular2: { t: 13.4 }, ordular4: { t: 20 }, ordular3: { t: 21.2 } },
    ek: [
      { key: 'avar', ll: [41.032, 28.915], ad: 'Avarlar', alt: '626', t: 9.2 },
      { key: 'pers', ll: [41.0045, 29.032], ad: 'Persler', alt: '626', t: 10.6 },
      { key: 'arap', ll: [40.985, 28.944], ad: 'Araplar', alt: '674 · 717', t: 13.9 },
      { key: 'bulgar', ll: [41.039, 28.926], ad: 'Bulgarlar', alt: '813', t: 20.4 },
      { key: 'rus', ll: [41.043, 29.021], ad: 'Ruslar', alt: '860', t: 21.5 },
    ],
  },
  // --- IX. Latinler
  mahalleler: {
    yil: 1180,
    bak: [bak(0, 'halic', 200, 38), bak(5, [41.021, 28.975, 4200], 176, 32), bak(13, [41.0165, 28.971, 1900], 22, 30), bak(20, [41.0165, 28.97, 2300], 352, 31), bak(27, 'halic', 330, 36)],
    yapi: [{ id: 'ayasofya', t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'konstantin', t: 0 }],
    isaret: { italyan: 13.2 },
    ek: [su('halic', 41.0215, 28.9665, 'Haliç', 5)],
  },
  altinkapi: {
    yil: 1261,
    bak: [bak(0, 'yarimada', 196, 44), bak(8, [41.012, 28.942, 6400], 222, 34), bak(18, [40.9945, 28.925, 2300], 236, 26), bak(26, [40.997, 28.931, 3600], 224, 29)],
    yapi: [{ id: 'ayasofya', t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'konstantin', t: 0 }],
    isaret: { altinkapi: 20.6 },
    ek: [{ key: 'konst', ll: [41.0086, 28.9802], yapi: 'ayasofya', ad: 'Konstantinopolis', alt: 'Latin İmparatorluğu, 1204–1261', t: 1.2, son: 17 }],
  },
  // --- X. Galata
  ceneviz: {
    yil: 1348,
    bak: [bak(0, 'halic', 192, 38), bak(7.5, [41.0245, 28.974, 2700], 184, 30), bak(14, 'galata', 204, 32), bak(19, [41.0252, 28.974, 1500], 216, 27)],
    sur: { galata: { t: 14.6, sure: 4 } },
    yapi: [{ id: 'ayasofya', t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'galatakulesi', t: 18.2 }],
    isaret: { galatakulesi: 19 },
    tepe: { galatakulesi: 'galatakulesi' },
    ev: { galata: [0.8, 9] },
    ek: [su('halic', 41.0235, 28.9655, 'Haliç', 7.6)],
  },
  'stin-poli': {
    yil: 1403,
    bak: [bak(0, 'yarimada', 200, 40), bak(8, [41.0145, 28.955, 6600], 176, 33), bak(18, 'yarimada', 156, 36)],
    yapi: [{ id: 'ayasofya', t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'galatakulesi', t: 0 }, { id: 'fatih', t: 0 }],
    ek: [{ key: 'stin', ll: [41.0135, 28.956], ad: 'stin Poli', alt: '“Şehre, Şehir’de”', t: 6.6 }],
  },
  // --- XI. 1453
  tutulma: {
    yil: 1453,
    bak: [bak(0, 'yarimada', 262, 24), bak(9, [41.012, 28.962, 5600], 250, 24), bak(21, [41.0095, 28.978, 2300], 236, 24)],
    yapi: [{ id: 'ayasofya', yil: 1440, t: 0 }, { id: 'hipodrom', t: 0 }, { id: 'galatakulesi', t: 0 }, { id: 'fatih', t: 0 }],
    ek: [{ key: 'aya', ll: [41.0086, 28.9802], yapi: 'ayasofya', ad: 'Ayasofya', alt: '26 Mayıs 1453', t: 22.6 }],
    gece: true,
  },
  // --- XII. Fatih'in şehri
  katmanlar: {
    yil: 1475,
    bak: [
      bak(0, 'yarimada', 180, 50),
      bak(5.2, [41.0118, 28.983, 1900], 146, 32),
      bak(9.8, [41.0192, 28.9502, 1500], 168, 29),
      bak(14.8, [41.011, 28.9655, 1700], 190, 33),
      bak(19.9, [40.9945, 28.925, 2000], 210, 30),
      bak(24, 'yarimada', 186, 44),
    ],
    yapi: [
      { id: 'ayasofya', t: 0 },
      { id: 'hipodrom', t: 0 },
      { id: 'galatakulesi', t: 0 },
      { id: 'konstantin', t: 0 },
      { id: 'topkapi', t: 4.2 },
      { id: 'fatih', yil: 1440, t: 0, son: 8.3 },
      { id: 'fatih', yil: 1475, t: 9.3 },
      { id: 'eskisaray', t: 13.6 },
      { id: 'bedesten', t: 16 },
      { id: 'yedikule', t: 19.2 },
      { id: 'eyup', t: 22 },
    ],
    isaret: { topkapisarayi: 4.5, fatihcamii: 8.5, eskisaray: 13.9, bedesten: 16.4, yedikule: 19.6, eyup: 23 },
    tepe: { topkapisarayi: 'topkapi', fatihcamii: 'fatih', eskisaray: 'eskisaray', bedesten: 'bedesten', yedikule: 'yedikule', eyup: 'eyup' },
  },
  // --- XVI. İşgal
  bolgeler: {
    yil: 1919,
    bak: [bak(0, 'sehir', 190, 44), bak(8, [41.02, 28.99, 7200], 168, 32), bak(13, 'sehir', 182, 50), bak(28, 'sehir', 194, 46)],
    yapi: [
      { id: 'ayasofya', t: 0 },
      { id: 'sultanahmet', t: 0 },
      { id: 'suleymaniye', t: 0 },
      { id: 'yenicami', t: 0 },
      { id: 'fatih', t: 0 },
      { id: 'galatakulesi', t: 0 },
      { id: 'dolmabahce', t: 0 },
      { id: 'haydarpasa', t: 0 },
    ],
    hat: { 'bolge-fransiz': { t: 17.9 }, 'bolge-ingiliz': { t: 20.6 }, 'bolge-italyan': { t: 22.7 } },
    isaret: { stambul: 18.4, pera: 20.9, asya: 23 },
    gemi: 'vapur',
  },
  // --- XVII. Cumhuriyet
  kopruler: {
    yil: 2026,
    bak: [
      bak(0, [41.06, 29.03, 14000, 13000], 182, 46),
      bak(6.3, [41.0455, 29.034, 2600], 204, 25),
      bak(10.6, [41.0915, 29.061, 2700], 196, 25),
      bak(14.2, [41.2025, 29.111, 4200], 200, 26),
      bak(18.4, [41.088, 29.06, 2900], 168, 29),
      bak(24, [41.12, 29.06, 14000, 21000], 180, 48),
    ],
    yapi: [
      { id: 'kopru-bogazici', t: 5.9 },
      { id: 'kopru-fsm', t: 9.6 },
      { id: 'kopru-yss', t: 13 },
      { id: 'ayasofya', t: 0 },
      { id: 'sultanahmet', t: 0 },
      { id: 'suleymaniye', t: 0 },
      { id: 'galatakulesi', t: 0 },
    ],
    isaret: { bogazici: 6.4, fsm: 10.2, yss: 13.6 },
    tepe: { bogazici: 'kopru-bogazici', fsm: 'kopru-fsm', yss: 'kopru-yss' },
    ek: [{ key: 'dareios', ll: [41.0847, 29.0561], ad: 'Dareios’un köprüsü', alt: 'geleneksel yeri, MÖ 513', t: 18.3 }],
    gemi: 'vapur',
  },
};

/** Kapanış haritasının dönemleri: yıl ve ayaktaki yapılar. */
const DONEM: Record<EraId, { yil: number; yapi: readonly (string | readonly [string, number])[]; gemi?: 'vapur' }> = {
  byzantion: { yil: 212, yapi: [['hipodrom', 390]] },
  konstantinopolis: { yil: 1200, yapi: ['ayasofya', 'hipodrom', 'konstantin', 'fatih', ['galatakulesi', 1348]] },
  kostantiniyye: {
    yil: 1880,
    yapi: ['ayasofya', 'topkapi', 'suleymaniye', 'sultanahmet', 'fatih', 'yenicami', 'bayezid', 'sehzade', 'yedikule', 'bedesten', 'eyup', 'galatakulesi', 'galatakoprusu', 'dolmabahce'],
    gemi: 'vapur',
  },
  istanbul: { yil: 2026, yapi: ['ayasofya', 'sultanahmet', 'suleymaniye', 'topkapi', 'galatakulesi', 'dolmabahce', 'haydarpasa', 'sirkeci', 'kopru-bogazici', 'kopru-fsm', 'kopru-yss'], gemi: 'vapur' },
};

/** Semt yoğunlukları, yıl yıl (aralar doğrusal). Temsilî: şehrin hangi çağda nereye kadar dolduğu. */
const YOGUNLUK: readonly (readonly [number, Partial<Record<Semt, number>>])[] = [
  [-7000, { agac: 0.95 }],
  [-700, { agac: 0.95 }],
  [-665, { agac: 0.92, akropol: 0.4, kalkhedon: 0.5 }],
  [-479, { agac: 0.85, akropol: 0.55, severus: 0.1, kalkhedon: 0.6, uskudar: 0.08 }],
  [195, { agac: 0.75, akropol: 0.6, severus: 0.25, kalkhedon: 0.6, uskudar: 0.2 }],
  [212, { agac: 0.72, akropol: 0.62, severus: 0.58, kalkhedon: 0.6, uskudar: 0.2 }],
  [326, { agac: 0.7, akropol: 0.62, severus: 0.7, konstantin: 0.1, kalkhedon: 0.6, uskudar: 0.25 }],
  [540, { agac: 0.5, akropol: 0.55, severus: 0.8, konstantin: 0.62, theodosius: 0.3, galata: 0.3, kalkhedon: 0.6, uskudar: 0.3 }],
  [717, { agac: 0.55, akropol: 0.5, severus: 0.62, konstantin: 0.4, theodosius: 0.16, galata: 0.12, kalkhedon: 0.35, uskudar: 0.2 }],
  [1180, { agac: 0.5, akropol: 0.5, severus: 0.78, konstantin: 0.56, theodosius: 0.26, galata: 0.3, kalkhedon: 0.3, uskudar: 0.25 }],
  [1261, { agac: 0.55, akropol: 0.35, severus: 0.5, konstantin: 0.3, theodosius: 0.14, galata: 0.2, kalkhedon: 0.25, uskudar: 0.2 }],
  [1348, { agac: 0.55, akropol: 0.34, severus: 0.46, konstantin: 0.28, theodosius: 0.13, galata: 0.8, kalkhedon: 0.2, uskudar: 0.25 }],
  [1453, { agac: 0.58, akropol: 0.28, severus: 0.4, konstantin: 0.22, theodosius: 0.12, galata: 0.9, kalkhedon: 0.15, uskudar: 0.3 }],
  [1475, { agac: 0.5, akropol: 0.3, severus: 0.66, konstantin: 0.48, theodosius: 0.26, galata: 0.92, kalkhedon: 0.15, uskudar: 0.4, eyup: 0.5 }],
  [1700, { agac: 0.42, akropol: 0.4, severus: 0.88, konstantin: 0.78, theodosius: 0.5, galata: 0.95, pera: 0.3, asya: 0.08, kalkhedon: 0.4, uskudar: 0.8, eyup: 0.8 }],
  [1880, { agac: 0.35, akropol: 0.45, severus: 0.92, konstantin: 0.85, theodosius: 0.6, galata: 0.97, pera: 0.7, asya: 0.25, kalkhedon: 0.8, uskudar: 0.9, eyup: 0.85, dis: 0.03 }],
  [1919, { agac: 0.32, akropol: 0.45, severus: 0.9, konstantin: 0.82, theodosius: 0.6, galata: 0.97, pera: 0.8, asya: 0.38, kalkhedon: 0.9, uskudar: 0.92, eyup: 0.85, dis: 0.06 }],
  [2026, { agac: 0.12, akropol: 0.4, severus: 0.95, konstantin: 0.97, theodosius: 0.95, galata: 0.98, pera: 0.98, asya: 0.95, kalkhedon: 0.97, uskudar: 0.97, eyup: 0.95, dis: 0.9 }],
];
export function yogunluk(yil: number, s: Semt): number {
  const Y = YOGUNLUK;
  let i = 0;
  while (i < Y.length - 2 && yil > Y[i + 1]![0]) i++;
  const [a, b] = [Y[i]!, Y[i + 1]!];
  const u = Math.min(1, Math.max(0, (yil - a[0]) / (b[0] - a[0])));
  return (a[1][s] ?? 0) * (1 - u) + (b[1][s] ?? 0) * u;
}

/** film.ts çizgi katmanı → yükselen sur. */
const SUR_KATMAN: Partial<Record<LayerId, readonly SurAd[]>> = {
  theodosius: ['kara'],
  blakherna: ['blakherna'],
  denizsurlari: ['deniz'],
  galata: ['galata'],
  akropol: ['akropol'],
  severus: ['severus'],
  konstantin: ['konstantin'],
};
const HAT_KATMAN: Partial<Record<LayerId, readonly string[]>> = { lykos: ['lykos'], yollar: ['yollar'], zincir: ['zincir'], herodot: ['herodot'], tunel: ['tunel'] };

type Harita = Extract<Stage, { k: 'harita' }>;
/** Motorun göreceği, tamamlanmış kurgu. */
export interface Plan {
  yil: number;
  bak: readonly Bakis[];
  ev: Record<Semt, readonly [number, number]>;
  yapi: readonly YapiAn[];
  sur: Partial<Record<SurAd, { t: number; son?: number; sure: number }>>;
  hat: Record<string, { t: number; sure: number }>;
  yazi: readonly Yazi[];
  gece: boolean;
  isik?: number;
  gemi: 'kurekli' | 'vapur';
  bulut?: readonly [number, number, number];
}

/** Bölüm künyesinde harita aynı yere, yazısız ve daha yüksekten bakar: ilk anın açılışı. */
export function planOf(anId: string, stage: Harita, baslik = false): Plan {
  const donem = anId.startsWith('atlas:') ? DONEM[anId.split(':')[1] as EraId] : undefined;
  const k: Kurgu =
    KURGU[anId] ??
    (donem
      ? {
          yil: donem.yil,
          bak: [{ t: 0, c: stage.frame!.c, w: stage.frame!.w, h: stage.frame!.h, yon: anId.endsWith(':') ? 184 : 198, egim: anId.endsWith(':') ? 50 : 30 }],
          yapi: donem.yapi.map((y) => (typeof y === 'string' ? { id: y, t: 0 } : { id: y[0], yil: y[1], t: 0 })),
          gemi: donem.gemi,
        }
      : { yil: 1475, bak: [bak(0, stage.view, 190, 44)] });
  const ev = Object.fromEntries(SEMTLER.map((s) => [s, k.ev?.[s] ?? [yogunluk(k.yil, s), 0]])) as Plan['ev'];
  const sur: Plan['sur'] = {};
  const hat: Plan['hat'] = {};
  for (const l of stage.layers ?? []) {
    const ciz = stage.draw?.includes(l);
    for (const s of SUR_KATMAN[l] ?? []) sur[s] = { t: ciz ? 1.5 : 0, sure: 2.6 };
    for (const h of HAT_KATMAN[l] ?? []) hat[h] = { t: ciz ? 1.5 : 0, sure: 2.4 };
  }
  for (const [s, v] of Object.entries(k.sur ?? {})) sur[s as SurAd] = { sure: 2.6, ...v };
  for (const [h, v] of Object.entries(k.hat ?? {})) hat[h] = { sure: 2.2, ...v! };
  const yazi: Yazi[] = (stage.marks ?? []).map((id, i) => {
    const m = MARKS[id];
    return { key: id, ll: m.ll, ad: m.label, alt: 'sub' in m ? m.sub : undefined, t: k.isaret?.[id] ?? 1.2 + i * 1.4, yapi: k.tepe?.[id] };
  });
  yazi.push(...(k.ek ?? []));
  for (const p of stage.pins ?? []) yazi.push({ key: p.key, ll: p.ll, ad: p.label, alt: p.sub, t: 0.4, pick: p.pick, sel: p.sel });
  const ilk = k.bak[0]!;
  return baslik
    ? { yil: k.yil, bak: [{ ...ilk, egim: Math.min(64, ilk.egim + 10), w: ilk.w * 1.25, h: ilk.h * 1.25 }], ev, yapi: (k.yapi ?? []).filter((y) => y.t === 0), sur: Object.fromEntries(Object.entries(sur).filter(([, v]) => v.t === 0).map(([a, v]) => [a, { ...v, son: undefined }])), hat: {}, yazi: [], gece: !!k.gece, gemi: k.gemi ?? 'kurekli' }
    : { yil: k.yil, bak: k.bak, ev, yapi: k.yapi ?? [], sur, hat, yazi, gece: !!k.gece, isik: k.isik, gemi: k.gemi ?? 'kurekli', bulut: k.bulut };
}
/** Kurgusu yazılmış anlar (birim test film.ts'teki bütün harita anlarını arar). */
export const KURGULU = Object.keys(KURGU);
export const DONEMLI = ERAS.map((e) => e.id);
