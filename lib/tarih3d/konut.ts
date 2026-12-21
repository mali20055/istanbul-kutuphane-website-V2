// Konut stilleri (Faz 6, K-67): şehrin sıradan evleri dönemine göre. Bu dosya yalnız veri ve küçük hesaplar
// (three yok): yerleştirme (doku.ts) Worker'da bunu okur, geometri (konutKit.ts) aynı ölçülerle kurulur.
//
// Ölçülerin kaynağı (docs/tarih-3b/arastirma/07 §5 ve “Derinlik turu”, 03 §ev tipleri):
// - Çobancaoğlu vd. 2018, METU JFA 35(1) (Haydar Mahallesi): çıkma genişliği ortalama 80–100 cm; sıra evde parsel
//   5–6 m cephe × 8–10 m derinlik (Müller-Wiener & Cramer 1982'den aktarım); örtü iki, üç ya da dört eğimli.
// - Özkaya (18. yy vakıf kayıtları): kat sayısı belli 240 evin %59'u iki, %32'si üç, %9'u tek katlı; yapı tabanı
//   %80'inde ≤ 172 m².
// - Tanyeli 1996 / Özkaya: 16. yy İstanbul evleri çoğunlukla tek katlı.
// - E. C. Yılmaz, “Fetih ve sonrasında İstanbul'da barınma kültürü”: vakıf kayıtlarında Bizans'tan kalma “kâfirî”
//   yığma evler, çoğu tek katlı, üstlerine sonradan eklenmiş ahşap “gurfe” odaları.
// - Zenon'un yapı yasası (CJ VIII.10.12, Saliou 2018 tam metin): §2 evler arası 12 ayak (~3,6 m).
// - Çokuğraş & Gençer 2016: 1726'da Müslüman evleri en çok 12 zira (~9 m), gayrimüslim evleri 9 zira.
// Kaynağı olmayan değer (çatı eğimi, kat yüksekliği, Bizans evinin biçimi) varsayımdır ve kartta temsilî yazılır.
// Kural (PLAN Faz 6 kabulü, 16 kural 8): biçimi temsilî olan evde pencere ve süs yok.
import type { Evidence, SourceRef } from './kanit';

export type KonutTuru =
  | 'bizans-tek'
  | 'bizans-gurfe'
  | 'bizans-avlu'
  | 'galata-tas'
  | 'osmanli-tek'
  | 'osmanli-iki'
  | 'osmanli-uc'
  | 'kagir-sira'
  | 'apartman'
  | 'harabe';

export type CatiTuru = 'besik' | 'kirma' | 'duz' | 'yok';

export type KonutStili = {
  tur: KonutTuru;
  ad: string;
  /** Parsel cephesi (m): sokağa bakan genişlik. */
  cephe: readonly [number, number];
  /** Parsel derinliği (m). */
  derinlik: readonly [number, number];
  kat: number;
  /** Kat yüksekliği (m). */
  katYuk: number;
  /** Üst katların sokağa taşması (m). */
  cikma: number;
  /** Saçak taşması (m). */
  sacak: number;
  /** Çatı eğimi (derece). */
  egim: number;
  cati: CatiTuru;
  /** Komşuyla arası (m): sıra evde 0'a yakın, ayrık evde daha geniş. */
  ara: readonly [number, number];
  /** Cephede pencere sırası çizilir mi (yalnız biçimi güçlü tahmin ya da daha iyi olan stilde). */
  pencere: boolean;
  /** Biçim iddiasının düzeyi (kartta). */
  kanit: Evidence;
  /** Kaynak kimlikleri (KONUT_KAYNAKLARI). */
  kaynak: readonly string[];
  /** Kartta “neden” satırı: neyin kaynaklı, neyin varsayım olduğu. */
  neden: string;
};

export const KONUT_KAYNAKLARI = {
  barinma: {
    id: 'barinma',
    kind: 'modern araştırma',
    title: 'E. C. Yılmaz, “Fetih ve sonrasında İstanbul’da barınma kültürü” (istanbultarihi.ist): vakıf kayıtlarında Bizans’tan kalma, çoğu tek katlı yığma evler ve üstlerine eklenmiş ahşap gurfe odaları',
  },
  zenon: {
    id: 'zenon',
    kind: 'çağdaş metin',
    title: 'Zenon’un yapı yasası (CJ VIII.10.12), C. Saliou’nun 2018 baskısı ve çevirisi: evler arası 12 ayak (~3,6 m), balkon kuralları',
    date: '476–479',
    url: 'https://halshs.archives-ouvertes.fr/halshs-01959597',
  },
  ozkaya: {
    id: 'ozkaya',
    kind: 'modern araştırma',
    title: 'Özkaya, 18. yüzyıl İstanbul evleri (vakıf kayıtları): %59 iki, %32 üç, %9 tek katlı; 16. yüzyılda çoğunlukla tek kat (Tanyeli 1996’ya dayanarak)',
  },
  cobancaoglu: {
    id: 'cobancaoglu',
    kind: 'modern araştırma',
    title: 'Çobancaoğlu vd., Haydar Mahallesi ahşap konutları, METU JFA 35(1), 2018: çıkma 80–100 cm, sıra ev parseli 5–6 × 8–10 m, iki–dört eğimli çatı',
    date: '2018',
  },
  gencer: {
    id: 'gencer',
    kind: 'modern araştırma',
    title: 'Çokuğraş & Gençer, 18. yüzyıl İstanbul yapı kuralları, ITU A|Z 2016: kat yüksekliği sınırları, kâgir zorunluluğu',
    date: '2016',
    url: 'https://doi.org/10.5505/itujfa.2016.54154',
  },
  yangin1865: {
    id: 'yangin1865',
    kind: 'modern araştırma',
    title: '1865 Hocapaşa yangını ve sonrası: ahşap yapı yasağı, kâgir teşviki (İstanbul 29 Mayıs Üniversitesi tezi)',
    url: 'https://openaccess.29mayis.edu.tr/xmlui/handle/20.500.12723/4547',
  },
  a07: {
    id: 'a07',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: kuralla şehir ve dönem stiline göre ev parametreleri (docs/tarih-3b/arastirma/07)',
    date: '2026',
  },
} satisfies Record<string, SourceRef>;

const BIZANS_NEDEN = 'Bizans evinin biçimine doğrudan kaynak yok: kat, çatı ve renk temsilî. Evler arası ~3,6 m Zenon yasasından.';

export const KONUT_STILLERI: Record<KonutTuru, KonutStili> = {
  'bizans-tek': {
    tur: 'bizans-tek',
    ad: 'Bizans evi, tek kat',
    cephe: [6.5, 9],
    derinlik: [7, 9],
    kat: 1,
    katYuk: 3.6,
    cikma: 0,
    sacak: 0.3,
    egim: 12,
    cati: 'besik',
    ara: [3, 5],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['barinma', 'zenon', 'a07'],
    neden: `Fetihten sonraki vakıf kayıtlarında Bizans’tan kalma yığma evlerin çoğu tek katlı. ${BIZANS_NEDEN}`,
  },
  'bizans-gurfe': {
    tur: 'bizans-gurfe',
    ad: 'Bizans evi, üstünde ahşap oda (gurfe)',
    cephe: [7, 9],
    derinlik: [8, 10],
    kat: 1,
    katYuk: 3.4,
    cikma: 0,
    sacak: 0.3,
    egim: 12,
    cati: 'duz',
    ara: [3, 5],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['barinma', 'zenon'],
    neden: `Yığma evin damına sonradan eklenmiş ahşap oda vakıf kayıtlarında geçiyor. ${BIZANS_NEDEN}`,
  },
  'bizans-avlu': {
    tur: 'bizans-avlu',
    ad: 'Bizans evi, avlulu',
    cephe: [8, 11],
    derinlik: [12, 15],
    kat: 2,
    katYuk: 3.4,
    cikma: 0,
    sacak: 0.3,
    egim: 12,
    cati: 'besik',
    ara: [3.6, 6],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['zenon', 'a07'],
    neden: `Sokağa duvarla kapanan avlu ve arkada iki katlı ev: temsilî tip. ${BIZANS_NEDEN}`,
  },
  'galata-tas': {
    tur: 'galata-tas',
    ad: 'Galata’da taş ev (Ceneviz)',
    cephe: [5.5, 7.5],
    derinlik: [8, 11],
    kat: 3,
    katYuk: 3.2,
    cikma: 0,
    sacak: 0.2,
    egim: 20,
    cati: 'besik',
    ara: [0, 0.6],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['a07'],
    neden: 'Surlu Ceneviz kolonisi sık ve yüksek yapılıydı; tek tek evlerin biçimi bilinmiyor, üç katlı taş ev temsilî.',
  },
  'osmanli-tek': {
    tur: 'osmanli-tek',
    ad: 'Osmanlı evi, tek kat',
    cephe: [6, 8],
    derinlik: [7, 9],
    kat: 1,
    katYuk: 3.2,
    cikma: 0,
    sacak: 0.6,
    egim: 22,
    cati: 'kirma',
    ara: [1, 3],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['ozkaya', 'barinma', 'a07'],
    neden: '16. yüzyıl evlerinin çoğu tek katlı (Özkaya, Tanyeli). Kırma çatı ve saçak sonraki evlerden geriye taşındı; eğim varsayım.',
  },
  'osmanli-iki': {
    tur: 'osmanli-iki',
    ad: 'Osmanlı evi, iki kat, çıkmalı',
    cephe: [5.5, 7],
    derinlik: [8, 10],
    kat: 2,
    katYuk: 3,
    cikma: 0.9,
    sacak: 0.6,
    egim: 22,
    cati: 'kirma',
    ara: [0, 1.5],
    pencere: true,
    kanit: 'güçlü tahmin',
    kaynak: ['ozkaya', 'cobancaoglu', 'gencer'],
    neden: 'Kâgir zemin kat, ahşap üst kat ve sokağa ~0,9 m çıkma ölçülü örneklerden; 18. yüzyıl evlerinin %59’u iki katlı. Çatı eğimi ve kat yüksekliği varsayım.',
  },
  'osmanli-uc': {
    tur: 'osmanli-uc',
    ad: 'Osmanlı sıra evi, üç kat, çıkmalı',
    cephe: [5, 6],
    derinlik: [8, 10],
    kat: 3,
    katYuk: 3,
    cikma: 0.9,
    sacak: 0.6,
    egim: 22,
    cati: 'kirma',
    ara: [0, 0.4],
    pencere: true,
    kanit: 'güçlü tahmin',
    kaynak: ['cobancaoglu', 'ozkaya', 'gencer'],
    neden: 'Sıra evde parsel 5–6 m × 8–10 m, üç kat, çıkma ~0,9 m (METU JFA 2018); 18. yüzyıl evlerinin %32’si üç katlı. 1726 kuralı yüksekliği ~9 m ile sınırlar.',
  },
  'kagir-sira': {
    tur: 'kagir-sira',
    ad: 'Kâgir sıra ev (19. yüzyıl sonu)',
    cephe: [6, 8],
    derinlik: [10, 13],
    kat: 3,
    katYuk: 3.6,
    cikma: 0,
    sacak: 0.1,
    egim: 16,
    cati: 'kirma',
    ara: [0, 0.2],
    pencere: true,
    kanit: 'güçlü tahmin',
    kaynak: ['yangin1865', 'a07'],
    neden: 'Büyük yangınlardan sonra ahşap yasaklandı, kâgir teşvik edildi; bitişik, üç–dört katlı kâgir sıra evler fotoğraflardan bilinir. Ölçüler temsilî.',
  },
  apartman: {
    tur: 'apartman',
    ad: 'Apartman',
    cephe: [10, 14],
    derinlik: [12, 16],
    kat: 6,
    katYuk: 3,
    cikma: 0,
    sacak: 0,
    egim: 0,
    cati: 'duz',
    ara: [0, 0.3],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['a07'],
    neden: 'Bugünkü şehrin binaları ileride gerçek izlerden (OSM) gelecek; bu kütle genel bir apartmanın temsilî hâli.',
  },
  harabe: {
    tur: 'harabe',
    ad: 'Yıkık ev',
    cephe: [6, 9],
    derinlik: [7, 9],
    kat: 1,
    katYuk: 3,
    cikma: 0,
    sacak: 0,
    egim: 0,
    cati: 'yok',
    ara: [2, 5],
    pencere: false,
    kanit: 'temsilî',
    kaynak: ['a07'],
    neden: 'Çatısı çökmüş, duvarları yer yer yıkılmış ev: yangın ve terk edilmiş mahalleler için temsilî.',
  },
};

export const KONUT_TURLERI = Object.keys(KONUT_STILLERI) as KonutTuru[];

/** Stilin örnek geometrisi bu ölçüde kurulur; yerleştirilen ev bu ölçüye göre ölçeklenir (≈ 1). */
export function nominal(s: KonutStili): { w: number; d: number } {
  return { w: (s.cephe[0] + s.cephe[1]) / 2, d: (s.derinlik[0] + s.derinlik[1]) / 2 };
}

/** Duvarların üstü (çatının başladığı yükseklik). */
export function duvarBoyu(s: KonutStili): number {
  return s.kat * s.katYuk;
}

/**
 * Duvar üstünden mahyaya çatı yüksekliği. Çatı düzlemi duvar çizgisinden geçer (saçak ucu duvar üstünün altında
 * kalır), bu yüzden saçak boyu yüksekliği değiştirmez. Kırma çatıda kısa kenar belirler; çıkma derinliğe katılır.
 */
export function catiBoyu(s: KonutStili, w: number, d: number): number {
  if (s.cati === 'duz' || s.cati === 'yok') return 0;
  const yari = (s.cati === 'besik' ? d : Math.min(w, d + s.cikma)) / 2;
  return yari * Math.tan((s.egim * Math.PI) / 180);
}

export type Karisim = Partial<Record<KonutTuru, number>>;

/** Dönem dokusu: o yıllarda bir mahallenin ev karışımı. Oranların kaynağı `neden`de. */
export type DokuDonemi = {
  id: string;
  ad: string;
  /** Başladığı yıl. */
  yil: number;
  karisim: Karisim;
  /** Mahalle sıklığı: 1 = sık; seyrek dönemde evler arası bahçe ve bostan çok. */
  siklik: number;
  kanit: Evidence;
  kaynak: readonly string[];
  neden: string;
};

export const DOKU_DONEMLERI: readonly DokuDonemi[] = [
  {
    id: 'bizans',
    ad: 'Geç Bizans',
    yil: 1204,
    karisim: { 'bizans-tek': 0.55, 'bizans-gurfe': 0.25, 'bizans-avlu': 0.2 },
    siklik: 0.45,
    kanit: 'temsilî',
    kaynak: ['barinma', 'zenon'],
    neden: 'Clavijo 1403’te sur içini “bostan ve tarlalarla ayrılmış küçük mahalleler” diye anlatır: seyrek doku. Tiplerin oranı temsilî.',
  },
  {
    id: 'erken-osmanli',
    ad: 'Erken Osmanlı',
    yil: 1453,
    karisim: { 'osmanli-tek': 0.72, 'bizans-gurfe': 0.16, 'bizans-tek': 0.12 },
    siklik: 0.7,
    kanit: 'güçlü tahmin',
    kaynak: ['ozkaya', 'barinma'],
    neden: '16. yüzyılda evlerin çoğu tek katlı; vakıf kayıtlarında Bizans’tan kalma yığma evler (bir kısmı gurfeli) hâlâ kullanılıyor. Oranlar temsilî.',
  },
  {
    id: 'osmanli-18',
    ad: '18. yüzyıl',
    yil: 1700,
    karisim: { 'osmanli-tek': 0.09, 'osmanli-iki': 0.59, 'osmanli-uc': 0.32 },
    siklik: 0.9,
    kanit: 'belgeli',
    kaynak: ['ozkaya'],
    neden: 'Kat sayısı belli 240 evin %9’u tek, %59’u iki, %32’si üç katlı (Özkaya, vakıf kayıtları).',
  },
  {
    id: 'osmanli-19',
    ad: '19. yüzyıl sonu',
    yil: 1870,
    karisim: { 'osmanli-iki': 0.34, 'osmanli-uc': 0.36, 'kagir-sira': 0.3 },
    siklik: 1,
    kanit: 'temsilî',
    kaynak: ['yangin1865', 'cobancaoglu'],
    neden: 'Yangınlardan sonra kâgir yapı yayıldı ama mahallelerin çoğu ahşap kaldı. Oranlar temsilî; Pervititch paftalarından sayılacak.',
  },
  {
    id: 'cumhuriyet',
    ad: 'Apartmanlaşma',
    yil: 1950,
    karisim: { apartman: 0.72, 'kagir-sira': 0.18, 'osmanli-uc': 0.1 },
    siklik: 1,
    kanit: 'temsilî',
    kaynak: ['a07'],
    neden: 'İkinci yarıda ahşap evlerin yerini apartmanlar aldı. Oranlar temsilî; bugünkü şehir gerçek bina izlerinden gelecek.',
  },
];

/** O yılın doku dönemi (ilk dönemden önceyse ilki). */
export function dokuDonemi(yil: number): DokuDonemi {
  let d = DOKU_DONEMLERI[0];
  for (const x of DOKU_DONEMLERI) if (x.yil <= yil) d = x;
  return d;
}

/** Ağırlıklı seçim: `r` ∈ [0, 1). Karışımın ağırlıkları toplamı 1 olmak zorunda değil. */
export function turSec(k: Karisim, r: number): KonutTuru {
  const girdiler = Object.entries(k) as [KonutTuru, number][];
  const top = girdiler.reduce((s, [, w]) => s + w, 0);
  let x = r * top;
  for (const [t, w] of girdiler) {
    x -= w;
    if (x < 0) return t;
  }
  return girdiler[girdiler.length - 1][0];
}
