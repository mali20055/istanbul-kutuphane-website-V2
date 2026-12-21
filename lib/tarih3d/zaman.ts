// Zamanı kaydır (Faz 7, K-68): şehrin MÖ 700'den bugüne büyümesi, yanması ve yeniden kurulması. Saf veri ve hesap
// (three yok): Worker'daki üretici (zamanUret.ts) evlere yapım ve yıkım yılı verir, motor yalnız yılı değiştirir.
//
// Yöntem (araştırma 15 §Kısaca 2, deney D1): her yerleşim bölgesinin (sıra) dönemleri (evre) vardır; bir evrenin
// evleri o evrenin geçiş anında yükselir, bir sonraki evrenin geçiş anında çöker. Geçiş anı yerden yere değişir:
// T(x, z) = evre yılı + dalga × gürültü(x, z) + büyüme kaynağına uzaklık × yıl/km. Böylece şehir bir anda değil,
// mahalle mahalle değişir. Yangın bandındaki evler yangın yılında çöker; bant yangından sonra kendi karışımıyla
// yeniden kurulur. Ev sayıları nüfusla orantılı değildir (telefon bütçesi): sıklığı gösterir, sayıyı değil.
//
// Kanıt: evrelerin yeri ve sıklığı temsilî (sınıf kartı), dönem yılları araştırma 03, 04, 05'ten; yangınların yılı
// belgeli, bantların sınırı temsilî.
import type { Card, Claim, Evidence, SourceRef } from './kanit';
import type { CameraPreset, SahneTanim } from './sahne';
import { KONUT_KAYNAKLARI, type Karisim } from './konut';
import { CLUSTERS_SUR_ICI as KAYNAK_KUMELER, SAHNE_1453, SOURCES as KAYNAK_1453 } from './sahne1453';
import { SUR_YILLARI } from './katmanlar';
import { CANLI_KAYNAKLARI } from './canli';
import { BUGUN_KAYNAKLARI } from './bugun';

/** Kaydırıcının uçları: Faz 5 haritasıyla aynı (MÖ 700: Byzantion'dan önce; bugün). */
export const ZAMAN_ILK = -700;
export const ZAMAN_SON = 2026;
/** Bir evin yükselme ve çökme süresi (yıl, kaydırıcı zamanında). Gölgelendirici aynı sayıları kullanır. */
export const YUKSELME = 6;
export const COKME = 3;
/** Yangından bu kadar yıl içinde gelecek olağan dönüşüm, yangından sonraki yeniden kuruluşa katılır. */
export const EMILME = 40;
/** “Hiç yıkılmadı” için yıkım yılı. */
export const SONSUZ = 9999;

const wp = (id: string, title: string, slug: string): SourceRef => ({
  id,
  kind: 'modern araştırma',
  title: `Vikipedi (İngilizce): ${title}`,
  date: '2026',
  url: `https://en.wikipedia.org/wiki/${slug}`,
});

export const ZAMAN_KAYNAKLARI: Record<string, SourceRef> = {
  ...KAYNAK_1453,
  ...KONUT_KAYNAKLARI,
  ...CANLI_KAYNAKLARI,
  ...BUGUN_KAYNAKLARI,
  a03n: {
    id: 'a03n',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: Bizans nüfusu (361 ~300 bin, 500 civarı 400–500 bin, 1000 ~500 bin, 1261 ~35 bin, 1453 30–50 bin), 1203–04 yangınları (docs/tarih-3b/arastirma/03)',
    date: '2026',
  },
  a04: {
    id: 'a04',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: Osmanlı nüfusu (1477 ~80 bin, 16. yy ortası ~500 bin, 1885 ~850 bin), yangınlar 1633–1912 (docs/tarih-3b/arastirma/04)',
    date: '2026',
  },
  a05: {
    id: 'a05',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: Cumhuriyet dönemi, 1950’lerden sonra apartmanlaşma ve sur dışına yayılma (docs/tarih-3b/arastirma/05)',
    date: '2026',
  },
  aTarih: {
    id: 'aTarih',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: İstanbul tarihi, sur hatlarının tarifi ve koordinatları (Patria, Zosimos, Janin; docs/arastirma/istanbul-tarihi.md)',
    date: '2026',
  },
  wpByzantion: wp('wpByzantion', 'Byzantium', 'Byzantium'),
  wpKalkhedon: wp('wpKalkhedon', 'Chalcedon', 'Chalcedon'),
  wpSurlar: wp('wpSurlar', 'Walls of Constantinople', 'Walls_of_Constantinople'),
  wpNika: wp('wpNika', 'Nika riots', 'Nika_riots'),
  wpHacli: wp('wpHacli', 'Fourth Crusade', 'Fourth_Crusade'),
  wp1660: wp('wp1660', 'Great Fire of 1660', 'Great_Fire_of_1660'),
  wpOsmanli: wp('wpOsmanli', 'Istanbul during the Ottoman Empire', 'Istanbul_during_the_Ottoman_Empire'),
  wpNufus: wp('wpNufus', 'Demographics of Istanbul', 'Demographics_of_Istanbul'),
  wpGalata: wp('wpGalataSemt', 'Galata', 'Galata'),
  wpUskudar: wp('wpUskudar', 'Üsküdar', '%C3%9Csk%C3%BCdar'),
  wpEyup: wp('wpEyup', 'Eyüp', 'Ey%C3%BCp'),
};

// ---------------------------------------------------------------- büyüme (gölgelendiricinin eşi)

const saturate = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Evin o yıldaki ölçeği: yapım yılından sonra YUKSELME yılda yükselir (sy 0 → 1), yıkım yılından sonra COKME yılda
 * çöker (sy 1 → 0, taban biraz daralır) ve kararır (yanık). Motorun gölgelendiricisi aynı formülü kullanır.
 */
export function buyume(yil: number, from: number, to: number): { sy: number; sxz: number; karar: number } {
  const r = smooth(saturate((yil - from) / YUKSELME));
  const c = saturate((yil - to) / COKME);
  // yapılmamış (r = 0) ya da tümden çökmüş (c = 1) ev taban izi de bırakmaz: örnek çizilse bile görünmez
  return { sy: r * (1 - c), sxz: r > 0 && c < 1 ? 1 - 0.3 * c : 0, karar: saturate(c * 1.6) };
}

/**
 * Bir ev grubunun çizim sırası (Faz 8): yıkım yılı büyükten küçüğe, eşitse yapım yılı küçükten büyüğe. Bu sırada bir
 * yılda ayakta olan ya da çökmekte olan evler hep dizinin başındadır; `count` yalnız onları çizer. Yapım sırasında
 * (`sayiAt`) yanmış evler de çizilirdi: 1880'de çizilen evin yarısına yakını çoktan çökmüştü.
 */
export function yikimSirasi(yillar: ArrayLike<number>): Uint32Array {
  const n = yillar.length >> 1;
  const sira = new Uint32Array(n);
  for (let i = 0; i < n; i++) sira[i] = i;
  sira.sort((a, b) => yillar[b * 2 + 1] - yillar[a * 2 + 1] || yillar[a * 2] - yillar[b * 2] || a - b);
  return sira;
}

/** Yıkım yılına göre azalan dizide yılda hâlâ görünen (yıkılmamış ya da çökmekte olan) kaç ev var: `count` bu. */
export function ayaktaSayisi(yikimAzalan: ArrayLike<number>, yil: number): number {
  let lo = 0;
  let hi = yikimAzalan.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (yil < yikimAzalan[mid] + COKME) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Yapım yılına göre sıralı dizide yılı geçmeyen kaç ev var (ikili arama). */
export function sayiAt(fromSirali: ArrayLike<number>, yil: number): number {
  let lo = 0;
  let hi = fromSirali.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (fromSirali[mid] <= yil) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// ---------------------------------------------------------------- gürültü ve geçiş anı

/** Metinden tohum (FNV-1a). */
export function tohumOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Yumuşak değer gürültüsü, [0, 1]; `olcek` metre (mahalle boyu). */
export function zamanGurultu(tohum: number, olcek = 900) {
  const h = (i: number, j: number) => {
    let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(tohum | 0, 982451653)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  };
  return (x: number, z: number) => {
    const fx0 = x / olcek;
    const fz0 = z / olcek;
    const i = Math.floor(fx0);
    const j = Math.floor(fz0);
    const u = smooth(fx0 - i);
    const v = smooth(fz0 - j);
    const a = h(i, j);
    const b = h(i + 1, j);
    const c = h(i, j + 1);
    const d = h(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

// ---------------------------------------------------------------- yerleşim

/** Evrenin bölgesinin sınırı: sur içi, Galata surunun içi, Konstantin surunun doğusu, sur dışı ya da yalnız daire. */
export type Sinir = 'sur_ici' | 'galata_ici' | 'konstantin' | 'sur_disi' | 'daire';

export type EvreBolge = {
  lat: number;
  lon: number;
  /** Yarıçap (m). */
  r: number;
  /** Hedef ev sayısı (yoğunluk 1'de). */
  n: number;
  /** Ana sokak yönü (derece; 0 doğu, 90 kuzey). */
  aci: number;
  sinir: Sinir;
  /** Merkezden uzaklaştıkça seyrelme (doku.ts); verilmezse 0,7. */
  dusus?: number;
};

export type Evre = {
  id: string;
  ad: string;
  /** Geçişin başladığı yıl. */
  yil: number;
  /** Geçişin yayıldığı süre (yıl). */
  dalga: number;
  /** Büyüme kaynağı: buradan uzaklaştıkça geçiş gecikir. */
  kaynak?: { lat: number; lon: number; yilKm: number };
  karisim: Karisim;
  /** 0–1: seyrek dönemde sokak boyunca bahçe ve bostan boşlukları. */
  seyreklik: number;
  bolgeler: EvreBolge[];
  kanit: Evidence;
  kaynaklar: string[];
  /** Kartın ilk cümlesi. */
  ozet: string;
};

export type Sira = { id: string; ad: string; evreler: Evre[] };

// Karışımlar (konut.ts'deki stiller; antik ev biçimi kitte yok: Bizans evi temsilî)
const ANTIK: Karisim = { 'bizans-tek': 0.65, 'bizans-avlu': 0.35 };
const ERKEN_BIZANS: Karisim = { 'bizans-avlu': 0.35, 'bizans-gurfe': 0.35, 'bizans-tek': 0.3 };
const KARANLIK: Karisim = { 'bizans-tek': 0.7, 'bizans-gurfe': 0.15, harabe: 0.15 };
const BIZANS: Karisim = { 'bizans-tek': 0.55, 'bizans-gurfe': 0.25, 'bizans-avlu': 0.2 };
const ERKEN_OSMANLI: Karisim = { 'osmanli-tek': 0.72, 'bizans-gurfe': 0.16, 'bizans-tek': 0.12 };
const OSMANLI_18: Karisim = { 'osmanli-tek': 0.09, 'osmanli-iki': 0.59, 'osmanli-uc': 0.32 };
const OSMANLI_19: Karisim = { 'osmanli-iki': 0.34, 'osmanli-uc': 0.36, 'kagir-sira': 0.3 };
const CUMHURIYET: Karisim = { apartman: 0.72, 'kagir-sira': 0.18, 'osmanli-uc': 0.1 };
const GALATA: Karisim = { 'galata-tas': 0.8, 'bizans-tek': 0.2 };
const PERA_19: Karisim = { 'kagir-sira': 0.55, apartman: 0.2, 'osmanli-uc': 0.25 };

// Tarihî Yarımada'nın dört bölgesi (kabaca): doğu çarşı ve saray çevresi, Haliç kıyısı, batı tepeleri, Marmara yakası
const DOGU = { lat: 41.011, lon: 28.968, r: 1350, aci: 25, sinir: 'sur_ici' as const };
const KUZEY = { lat: 41.0265, lon: 28.952, r: 1150, aci: 40, sinir: 'sur_ici' as const };
const BATI = { lat: 41.017, lon: 28.933, r: 1200, aci: 15, sinir: 'sur_ici' as const };
const GUNEY = { lat: 41.001, lon: 28.938, r: 1150, aci: 10, sinir: 'sur_ici' as const };
const yarimada = (d: number, k: number, b: number, g: number): EvreBolge[] => [
  { ...DOGU, n: d },
  { ...KUZEY, n: k },
  { ...BATI, n: b },
  { ...GUNEY, n: g },
];
/** Sarayburnu: Byzantion'un akropolü; şehir buradan batıya büyüdü. */
const SARAYBURNU = { lat: 41.0125, lon: 28.9845 };

/**
 * Konstantin surunun yaklaşık izi (Haliç'te Aziz Antonios civarından Marmara'da Davutpaşa–Samatya arasına; araştırmadaki
 * tarifin koordinatları, şematik). 330–413 arasında şehir bunun doğusundaydı. Faz 11'de 3B sur da aynı hattan.
 */
export const KONSTANTIN_SURU: readonly (readonly [number, number])[] = [
  [41.0283, 28.9563],
  [41.0258, 28.9528],
  [41.0197, 28.9468],
  [41.015, 28.942],
  [41.0103, 28.9385],
  [41.005, 28.937],
  [41.0003, 28.9362],
];

/** 1453 sahnesinin seyrek kümeleri (sahne1453.ts) evlerin yarısıyla: geç Bizans. */
const GEC_BIZANS_KUMELERI = (): EvreBolge[] =>
  KAYNAK_KUMELER.map((c) => ({ lat: c.lat, lon: c.lon, r: c.r, n: Math.round(c.n / 2), aci: c.angle, sinir: 'sur_ici' as const, dusus: 1.6 }));

export const SIRALAR: readonly Sira[] = [
  {
    id: 'yarimada',
    ad: 'Tarihî Yarımada',
    evreler: [
      {
        id: 'byzantion',
        ad: 'Byzantion',
        yil: -660,
        dalga: 120,
        karisim: ANTIK,
        seyreklik: 0.5,
        bolgeler: [{ lat: 41.0115, lon: 28.9815, r: 520, n: 160, aci: 30, sinir: 'sur_ici', dusus: 1.2 }],
        kanit: 'temsilî',
        kaynaklar: ['wpByzantion', 'a03'],
        ozet: 'Megaralıların kurduğu Byzantion, Sarayburnu tepesindeki akropolün çevresinde küçük bir liman kenti. Antik ev biçimi kitte yok; evler temsilî.',
      },
      {
        id: 'severus',
        ad: 'Roma kenti',
        yil: 196,
        dalga: 60,
        karisim: ANTIK,
        seyreklik: 0.4,
        bolgeler: [{ lat: 41.01, lon: 28.976, r: 900, n: 380, aci: 25, sinir: 'sur_ici', dusus: 1 }],
        kanit: 'temsilî',
        kaynaklar: ['wpByzantion', 'wpSurlar'],
        ozet: 'Septimius Severus 196’da kenti yıktırıp yeniden kurdu ve surunu batıya taşıdı; kent bugünkü Çemberlitaş’a kadar uzandı.',
      },
      {
        id: 'konstantin',
        ad: 'Konstantinopolis',
        yil: 330,
        dalga: 30,
        kaynak: { ...SARAYBURNU, yilKm: 18 },
        karisim: ERKEN_BIZANS,
        seyreklik: 0.25,
        bolgeler: [
          { ...DOGU, n: 1100, sinir: 'konstantin' },
          { ...KUZEY, n: 300, sinir: 'konstantin' },
          { ...GUNEY, n: 150, sinir: 'konstantin' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['wpSurlar', 'a03n'],
        ozet: 'Konstantin 330’da kenti başkent yaptı; yeni suru (yeri yaklaşık) kenti iki buçuk kilometre batıya genişletti. Kent doğudan batıya doldu.',
      },
      {
        id: 'theodosius',
        ad: 'Theodosius surlarının içi',
        yil: 440,
        dalga: 60,
        kaynak: { ...SARAYBURNU, yilKm: 14 },
        karisim: ERKEN_BIZANS,
        seyreklik: 0.2,
        bolgeler: yarimada(1300, 750, 500, 600),
        kanit: 'temsilî',
        kaynaklar: ['wpSurlar', 'a03n'],
        ozet: 'Kara surları (413) kentin alanını ikiye katladı. 500 civarında nüfus 400–500 bin; batı tepelerinde sarnıçlar, bahçeler ve manastırlar arasında seyrek mahalleler.',
      },
      {
        id: 'karanlik',
        ad: 'Veba ve kuşatmalar',
        yil: 610,
        dalga: 140,
        karisim: KARANLIK,
        seyreklik: 0.5,
        bolgeler: yarimada(650, 300, 120, 200),
        kanit: 'temsilî',
        kaynaklar: ['a03n', 'wpNufus'],
        ozet: '541 ve 747 vebaları, 626 Avar-Pers ve 674–718 Arap kuşatmalarıyla kent küçüldü; 8. yüzyılda nüfus birkaç on bine indi, boş kalan evler yıkıldı.',
      },
      {
        id: 'orta-bizans',
        ad: 'Orta Bizans',
        yil: 800,
        dalga: 250,
        kaynak: { ...SARAYBURNU, yilKm: 10 },
        karisim: BIZANS,
        seyreklik: 0.25,
        bolgeler: yarimada(1200, 750, 400, 500),
        kanit: 'temsilî',
        kaynaklar: ['a03n'],
        ozet: '9. yüzyıldan sonra kent yeniden doldu; 1000 civarında nüfus yarım milyona yaklaştı, Haliç kıyısında İtalyan iskeleleri açıldı.',
      },
      {
        id: 'gec-bizans',
        ad: 'Latin işgali ve geç Bizans',
        yil: 1204,
        dalga: 57,
        karisim: BIZANS,
        seyreklik: 0.55,
        bolgeler: GEC_BIZANS_KUMELERI(),
        kanit: 'temsilî',
        kaynaklar: ['a03n', 'a03', 'clavijo'],
        ozet: '1204 yağması ve Latin işgaliyle kent boşaldı (1261’de ~35 bin). 1453’e kadar Clavijo’nun gördüğü gibi bostanlarla ayrılmış küçük mahalleler.',
      },
      {
        id: 'erken-osmanli',
        ad: 'Fetihten sonra',
        yil: 1453,
        dalga: 100,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.3,
        bolgeler: yarimada(1300, 850, 650, 650),
        kanit: 'güçlü tahmin',
        kaynaklar: ['a04', 'barinma'],
        ozet: 'Fetihten sonra kente göç getirildi (1477’de ~80 bin, 16. yüzyıl ortasında ~500 bin). Mahalleler cami ve imaretlerin çevresinde kuruldu.',
      },
      {
        id: 'osmanli-18',
        ad: '18. yüzyıl',
        yil: 1700,
        dalga: 60,
        karisim: OSMANLI_18,
        seyreklik: 0.1,
        bolgeler: yarimada(1500, 1000, 900, 850),
        kanit: 'güçlü tahmin',
        kaynaklar: ['a04', 'ozkaya', 'cobancaoglu'],
        ozet: 'Sık, iki-üç katlı ahşap evler; 1660’tan sonraki yangınlar mahalleleri defalarca yeniden yazdı.',
      },
      {
        id: 'osmanli-19',
        ad: '19. yüzyıl',
        yil: 1870,
        dalga: 50,
        karisim: OSMANLI_19,
        seyreklik: 0,
        bolgeler: yarimada(1500, 1000, 900, 850),
        kanit: 'temsilî',
        kaynaklar: ['a04', 'gencer'],
        ozet: 'Yangınlardan sonra kâgir sıra evler ve düz sokaklar; ahşap ev yine çoğunluk.',
      },
      {
        id: 'cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1950,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: yarimada(750, 600, 750, 650),
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: '1950’lerden sonra ahşap evlerin yerini apartmanlar aldı; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'galata',
    ad: 'Galata ve Pera',
    evreler: [
      {
        id: 'galata-ceneviz',
        ad: 'Ceneviz Galata’sı',
        yil: 1267,
        dalga: 60,
        karisim: GALATA,
        seyreklik: 0,
        bolgeler: [{ lat: 41.0245, lon: 28.9745, r: 600, n: 475, aci: 35, sinir: 'galata_ici', dusus: 0.4 }],
        kanit: 'temsilî',
        kaynaklar: ['wpGalata', 'a03'],
        ozet: 'Bizans 1267’de Galata’yı Cenevizlilere verdi; surlar 1303’ten sonra yükseldi. Sık taş evler.',
      },
      {
        id: 'galata-osmanli',
        ad: 'Galata ve Pera bağları',
        yil: 1550,
        dalga: 80,
        karisim: { 'galata-tas': 0.45, 'osmanli-iki': 0.4, 'osmanli-tek': 0.15 },
        seyreklik: 0.15,
        bolgeler: [
          { lat: 41.0245, lon: 28.9745, r: 600, n: 500, aci: 35, sinir: 'galata_ici', dusus: 0.4 },
          { lat: 41.0335, lon: 28.977, r: 700, n: 250, aci: 45, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['wpGalata', 'a04'],
        ozet: 'Surların dışında, Pera bağlarında elçilik konakları ve Levanten evleri çoğaldı.',
      },
      {
        id: 'pera-19',
        ad: 'Pera',
        yil: 1870,
        dalga: 40,
        karisim: PERA_19,
        seyreklik: 0,
        bolgeler: [
          { lat: 41.0245, lon: 28.9745, r: 600, n: 550, aci: 35, sinir: 'daire', dusus: 0.4 },
          { lat: 41.0335, lon: 28.977, r: 800, n: 900, aci: 45, sinir: 'daire' },
          { lat: 41.028, lon: 28.983, r: 380, n: 250, aci: 30, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['wpGalata', 'a04'],
        ozet: 'Galata surları 1864’te yıkıldı; 1870 Pera yangınından sonra kâgir apartmanlar ve sıra evler.',
      },
      {
        id: 'pera-cumhuriyet',
        ad: 'Beyoğlu',
        yil: 1950,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [
          { lat: 41.0245, lon: 28.9745, r: 600, n: 500, aci: 35, sinir: 'daire', dusus: 0.4 },
          { lat: 41.0335, lon: 28.977, r: 850, n: 900, aci: 45, sinir: 'daire' },
          { lat: 41.028, lon: 28.983, r: 380, n: 250, aci: 30, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'kasimpasa',
    ad: 'Kasımpaşa ve Hasköy',
    evreler: [
      {
        id: 'kasimpasa-osmanli',
        ad: 'Tersane mahalleleri',
        yil: 1520,
        dalga: 80,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.35,
        bolgeler: [
          { lat: 41.036, lon: 28.964, r: 650, n: 200, aci: 30, sinir: 'daire' },
          { lat: 41.042, lon: 28.948, r: 500, n: 100, aci: 20, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['wpOsmanli', 'a04'],
        ozet: 'Haliç tersanesinin çevresinde Kasımpaşa; Hasköy’de Yahudi ve Ermeni mahalleleri.',
      },
      {
        id: 'kasimpasa-19',
        ad: '19. yüzyıl',
        yil: 1850,
        dalga: 50,
        karisim: OSMANLI_18,
        seyreklik: 0.1,
        bolgeler: [
          { lat: 41.036, lon: 28.964, r: 700, n: 330, aci: 30, sinir: 'daire' },
          { lat: 41.042, lon: 28.948, r: 550, n: 170, aci: 20, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['a04'],
        ozet: 'Ahşap evlerle dolu sık mahalleler.',
      },
      {
        id: 'kasimpasa-cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1960,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [
          { lat: 41.036, lon: 28.964, r: 750, n: 400, aci: 30, sinir: 'daire' },
          { lat: 41.042, lon: 28.948, r: 600, n: 200, aci: 20, sinir: 'daire' },
        ],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'uskudar',
    ad: 'Üsküdar',
    evreler: [
      {
        id: 'khrysopolis',
        ad: 'Khrysopolis',
        yil: -400,
        dalga: 100,
        karisim: ANTIK,
        seyreklik: 0.5,
        bolgeler: [{ lat: 41.0262, lon: 29.0128, r: 320, n: 80, aci: 60, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpUskudar'],
        ozet: 'Kalkhedon’un limanı Khrysopolis (“altın kent”); küçük bir iskele yerleşimi.',
      },
      {
        id: 'uskudar-osmanli',
        ad: 'Osmanlı Üsküdar’ı',
        yil: 1352,
        dalga: 100,
        karisim: { 'osmanli-tek': 0.85, 'bizans-tek': 0.15 },
        seyreklik: 0.3,
        bolgeler: [{ lat: 41.0262, lon: 29.0128, r: 320, n: 80, aci: 60, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpUskudar', 'barinma'],
        ozet: 'Üsküdar 14. yüzyıl ortasında Osmanlı’ya geçti; fetihten önce boğazın Anadolu yakasındaki Osmanlı iskelesi.',
      },
      {
        id: 'uskudar-16',
        ad: 'Selatin camileri çevresinde',
        yil: 1550,
        dalga: 80,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.3,
        bolgeler: [{ lat: 41.024, lon: 29.018, r: 900, n: 450, aci: 50, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpUskudar', 'a04'],
        ozet: 'Mihrimah Sultan (1548) ve Atik Valide (1583) külliyelerinin çevresinde mahalleler büyüdü.',
      },
      {
        id: 'uskudar-18',
        ad: '18. yüzyıl',
        yil: 1750,
        dalga: 60,
        karisim: OSMANLI_18,
        seyreklik: 0.1,
        bolgeler: [{ lat: 41.024, lon: 29.018, r: 1000, n: 500, aci: 50, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a04'],
        ozet: 'Ahşap evlerle sık mahalleler; 20. yüzyıla kadar büyük ölçüde ahşap kaldı.',
      },
      {
        id: 'uskudar-cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1960,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [{ lat: 41.022, lon: 29.02, r: 1300, n: 900, aci: 50, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'kadikoy',
    ad: 'Kadıköy',
    evreler: [
      {
        id: 'kalkhedon',
        ad: 'Kalkhedon',
        yil: -685,
        dalga: 100,
        karisim: ANTIK,
        seyreklik: 0.4,
        bolgeler: [{ lat: 40.9905, lon: 29.025, r: 420, n: 120, aci: 30, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpKalkhedon'],
        ozet: 'Byzantion’dan birkaç yıl önce kurulan Megara kolonisi (Herodotos’un “körler kenti”).',
      },
      {
        id: 'kadikoy-koy',
        ad: 'Köy',
        yil: 640,
        dalga: 100,
        karisim: { 'bizans-tek': 0.8, harabe: 0.2 },
        seyreklik: 0.6,
        bolgeler: [{ lat: 40.9905, lon: 29.025, r: 350, n: 50, aci: 30, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpKalkhedon'],
        ozet: 'Pers ve Arap akınlarından sonra Kalkhedon küçük bir yerleşime döndü.',
      },
      {
        id: 'kadikoy-osmanli',
        ad: 'Osmanlı köyü',
        yil: 1460,
        dalga: 60,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.5,
        bolgeler: [{ lat: 40.9905, lon: 29.025, r: 350, n: 80, aci: 30, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpKalkhedon', 'a04'],
        ozet: 'Kadıköy uzun süre bağ ve bostanlar arasında bir köy kaldı.',
      },
      {
        id: 'kadikoy-19',
        ad: 'Banliyö',
        yil: 1870,
        dalga: 40,
        karisim: OSMANLI_19,
        seyreklik: 0.2,
        bolgeler: [{ lat: 40.99, lon: 29.028, r: 900, n: 450, aci: 30, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a04'],
        ozet: 'Vapur seferleri ve demiryoluyla (1873) Kadıköy köşk ve sıra evlerle büyüdü.',
      },
      {
        id: 'kadikoy-cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1955,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [{ lat: 40.99, lon: 29.03, r: 1300, n: 800, aci: 30, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'eyup',
    ad: 'Eyüp',
    evreler: [
      {
        id: 'eyup-osmanli',
        ad: 'Eyüp Sultan çevresi',
        yil: 1458,
        dalga: 60,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.35,
        bolgeler: [{ lat: 41.0475, lon: 28.934, r: 600, n: 150, aci: 20, sinir: 'sur_disi' }],
        kanit: 'temsilî',
        kaynaklar: ['wpEyup'],
        ozet: 'Eyüp Sultan Camii (1458) surların dışındaki ilk Osmanlı mahallesinin çekirdeği oldu.',
      },
      {
        id: 'eyup-18',
        ad: '18. yüzyıl',
        yil: 1700,
        dalga: 60,
        karisim: OSMANLI_18,
        seyreklik: 0.15,
        bolgeler: [{ lat: 41.047, lon: 28.935, r: 750, n: 350, aci: 20, sinir: 'sur_disi' }],
        kanit: 'temsilî',
        kaynaklar: ['wpEyup', 'a04'],
        ozet: 'Haliç boyunca yalılar ve ahşap mahalleler.',
      },
      {
        id: 'eyup-cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1960,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [{ lat: 41.047, lon: 28.935, r: 900, n: 450, aci: 20, sinir: 'sur_disi' }],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'besiktas',
    ad: 'Beşiktaş',
    evreler: [
      {
        id: 'besiktas-osmanli',
        ad: 'Saray bahçeleri ve köy',
        yil: 1600,
        dalga: 80,
        karisim: ERKEN_OSMANLI,
        seyreklik: 0.4,
        bolgeler: [{ lat: 41.043, lon: 29.005, r: 600, n: 150, aci: 40, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['wpOsmanli'],
        ozet: 'Boğaz kıyısında saray bahçeleri ve küçük bir iskele köyü.',
      },
      {
        id: 'besiktas-19',
        ad: '19. yüzyıl',
        yil: 1860,
        dalga: 50,
        // kâgir sıra ev 1865 yangınından sonra yaygınlaştı (anakronizm listesi): burada yalnız ahşap evler
        karisim: { 'osmanli-iki': 0.45, 'osmanli-uc': 0.55 },
        seyreklik: 0.15,
        bolgeler: [{ lat: 41.043, lon: 29.006, r: 750, n: 400, aci: 40, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a04'],
        ozet: 'Dolmabahçe Sarayı’ndan (1853) sonra saray çevresi mahalleleri büyüdü.',
      },
      {
        id: 'besiktas-cumhuriyet',
        ad: 'Apartmanlar',
        yil: 1960,
        dalga: 40,
        karisim: CUMHURIYET,
        seyreklik: 0,
        bolgeler: [{ lat: 41.044, lon: 29.006, r: 900, n: 600, aci: 40, sinir: 'daire' }],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: 'Apartmanlar; tek tek binalar temsilî.',
      },
    ],
  },
  {
    id: 'sur-disi',
    ad: 'Kara surlarının dışı',
    evreler: [
      {
        id: 'sur-disi-cumhuriyet',
        ad: 'Sur dışına yayılma',
        yil: 1955,
        dalga: 50,
        kaynak: { lat: 41.012, lon: 28.925, yilKm: 6 },
        karisim: CUMHURIYET,
        seyreklik: 0.1,
        bolgeler: [{ lat: 41.012, lon: 28.91, r: 1500, n: 1250, aci: 20, sinir: 'sur_disi', dusus: 0.6 }],
        kanit: 'temsilî',
        kaynaklar: ['a05'],
        ozet: '1950’lerden sonra kent kara surlarının dışına, Zeytinburnu ve Topkapı’ya taştı.',
      },
    ],
  },
];

/** Sıradaki evrenin o yerdeki geçiş anı (yıl). */
export function gecisAni(e: Evre, x: number, z: number, gurultu: (x: number, z: number) => number, kaynakXZ?: readonly [number, number]): number {
  let t = e.yil + e.dalga * gurultu(x, z);
  if (e.kaynak && kaynakXZ) t += (e.kaynak.yilKm * Math.hypot(x - kaynakXZ[0], z - kaynakXZ[1])) / 1000;
  return t;
}

/** Evrenin kartı (sınıf kartı: binlerce ev aynı kartı paylaşır). */
export function evreKarti(s: Sira, i: number): Card {
  const e = s.evreler[i];
  const next = s.evreler[i + 1];
  const claims: Claim[] = [
    { aspect: 'yer', level: 'temsilî', sources: e.kaynaklar, why: 'Bölgenin yeri ve sınırı kaynaklardan kabaca; sokaklar ve parseller kuralla.' },
    { aspect: 'biçim', level: e.kanit, sources: e.kaynaklar, why: 'Ev biçimleri dönemin stil karışımından (konut.ts).' },
    { aspect: 'plan', level: 'temsilî', sources: ['a07'], why: 'Ev sayısı nüfusla orantılı değil, sıklığı gösterir (telefon bütçesi).' },
  ];
  return {
    id: `evre:${e.id}`,
    name: `${s.ad}: ${e.ad}`,
    period: { from: e.yil, to: next ? next.yil - 1 : ZAMAN_SON },
    state: e.id === 'karanlik' || e.id === 'gec-bizans' ? 'yıpranmış' : 'bakımlı',
    claims,
    summary: e.ozet,
    isClass: true,
    origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
  };
}

// ---------------------------------------------------------------- yangınlar

export type Yangin = {
  id: string;
  ad: string;
  yil: number;
  /** Bandın merkezi ve yarı eksenleri (m; rx doğu-batı, rz kuzey-güney, `aci` kadar döndürülmüş). */
  lat: number;
  lon: number;
  rx: number;
  rz: number;
  aci: number;
  /** Hangi yerleşim sırasında. */
  sira: string;
  /** Yanan evlerin ne kadarı yeniden kuruldu (0–1). */
  yeniden: number;
  /** Yeniden kurulanların karışımı. */
  karisim: Karisim;
  kaynaklar: string[];
  ozet: string;
};

export const YANGINLAR: readonly Yangin[] = [
  {
    id: 'nika',
    ad: 'Nika ayaklanması',
    yil: 532,
    lat: 41.0085,
    lon: 28.9765,
    rx: 560,
    rz: 320,
    aci: 8,
    sira: 'yarimada',
    yeniden: 0.95,
    karisim: ERKEN_BIZANS,
    kaynaklar: ['wpNika'],
    ozet: 'Ocak 532’deki ayaklanmada Augusteion çevresi yandı: eski Ayasofya, Aya İrini, Zeuksippos hamamları, Mese’nin revakları. Justinianus kenti yeniden kurdu.',
  },
  {
    id: 'hacli',
    ad: 'Haçlı yangınları',
    yil: 1203,
    lat: 41.0115,
    lon: 28.968,
    rx: 620,
    rz: 1150,
    aci: 15,
    sira: 'yarimada',
    yeniden: 0.3,
    karisim: BIZANS,
    kaynaklar: ['wpHacli', 'a03n'],
    ozet: '1203–1204’te üç büyük yangın: Ağustos 1203 yangını Haliç’ten Marmara’ya kentin ortasını yaktı. Latin işgalinde yanık alan büyük ölçüde boş kaldı.',
  },
  {
    id: 'yangin1660',
    ad: '1660 büyük yangını',
    yil: 1660,
    lat: 41.0135,
    lon: 28.96,
    rx: 1700,
    rz: 1250,
    aci: 0,
    sira: 'yarimada',
    yeniden: 0.9,
    karisim: ERKEN_OSMANLI,
    kaynaklar: ['wp1660', 'a04'],
    ozet: '49 saat süren yangın kentin üçte ikisini yaktı. Ardından Yeni Cami tamamlandı, Mısır Çarşısı yapıldı.',
  },
  {
    id: 'hocapasa',
    ad: 'Hocapaşa yangını',
    yil: 1865,
    lat: 41.0075,
    lon: 28.9705,
    rx: 720,
    rz: 950,
    aci: 35,
    sira: 'yarimada',
    yeniden: 0.85,
    karisim: { 'kagir-sira': 0.55, 'osmanli-uc': 0.25, 'osmanli-iki': 0.2 },
    kaynaklar: ['yangin1865', 'a04'],
    ozet: 'Hocapaşa’dan Marmara’ya ~1.900 bina yandı. Yanık alanda ahşap yasaklandı, kâgir ve düz geniş sokaklar istendi.',
  },
];

/** Nokta yangın bandının içinde mi (döndürülmüş elips, yerel metre). */
export function bantta(y: Pick<Yangin, 'rx' | 'rz' | 'aci'>, merkez: readonly [number, number], x: number, z: number): boolean {
  const a = (y.aci * Math.PI) / 180;
  const dx = x - merkez[0];
  const dz = z - merkez[1];
  // `aci`: bandın doğu ekseninin haritada saat yönünün tersine dönüşü (derece). z güneye baktığından yerel
  // eksenler e1 = (cos a, −sin a) ve e2 = (sin a, cos a); motorun gölgelendiricisi aynı formülü kullanır.
  const u = dx * Math.cos(a) - dz * Math.sin(a);
  const v = dx * Math.sin(a) + dz * Math.cos(a);
  return (u / y.rx) ** 2 + (v / y.rz) ** 2 <= 1;
}

/** Yangının parıltısı: yangın yılının hemen öncesinden üç yıl sonrasına kadar; başka zaman 0. */
export function yanginGucu(yil: number): { yangin: Yangin | null; guc: number } {
  let best: Yangin | null = null;
  let guc = 0;
  for (const f of YANGINLAR) {
    const t = yil - f.yil;
    const g = t < 0 ? saturate(1 + t / 0.5) : saturate(1 - t / 3);
    if (g > guc) {
      guc = g;
      best = f;
    }
  }
  return { yangin: best, guc };
}

// ---------------------------------------------------------------- kayıp yapıların izi

/** Yok olan ya da yerine başka yapı gelen simge yapının hayalet konturu (haller.ts'deki hâlden). */
export type Iz = { id: string; yapi: string; hal: number; ad: string; from: number; to: number; ozet: string };

export const IZLER: readonly Iz[] = [
  {
    id: 'havariyun',
    yapi: 'fatih',
    hal: 0,
    ad: 'Havariyun Kilisesi’nin yeri',
    from: 1462,
    to: ZAMAN_SON,
    ozet: 'Fatih Camii 1463–70’te yıkılan Havariyun Kilisesi’nin yerine yapıldı; kilisenin biçimi tariften (bilinmiyor).',
  },
  {
    id: 'buyuksaray',
    yapi: 'buyuksaray',
    hal: 1,
    ad: 'Büyük Saray’ın yeri',
    from: 1610,
    to: ZAMAN_SON,
    ozet: 'Büyük Saray’ın kalıntıları Sultanahmet Camii ve Arasta’nın altında kaldı.',
  },
  {
    id: 'forum',
    yapi: 'forum',
    hal: 1,
    ad: 'Konstantin Forumu’nun yeri',
    from: 1500,
    to: ZAMAN_SON,
    ozet: 'Yuvarlak forum Osmanlı döneminde yok oldu; ortasındaki sütun (Çemberlitaş) ayakta.',
  },
  {
    id: 'milion',
    yapi: 'milion',
    hal: 0,
    ad: 'Milion’un yeri',
    from: 1500,
    to: 1967,
    ozet: 'Sıfır noktası ortadan kalktı; 1960’larda bir parçası kazıda bulundu.',
  },
];

export function izAt(yil: number): Iz[] {
  return IZLER.filter((z) => yil >= z.from && yil <= z.to);
}

// ---------------------------------------------------------------- yıl özeti

export type Donem = { ad: string; from: number };

/** Kaydırıcının üstündeki dönem adı. */
export const DONEMLER: readonly Donem[] = [
  { ad: 'Yerleşimden önce', from: ZAMAN_ILK },
  { ad: 'Byzantion', from: -660 },
  { ad: 'Roma kenti', from: 196 },
  { ad: 'Konstantinopolis', from: 330 },
  { ad: 'Orta Bizans', from: 800 },
  { ad: 'Latin işgali', from: 1204 },
  { ad: 'Geç Bizans', from: 1261 },
  { ad: 'Osmanlı İstanbul’u', from: 1453 },
  { ad: 'Cumhuriyet', from: 1923 },
];

export function donemAt(yil: number): Donem {
  let d = DONEMLER[0];
  for (const x of DONEMLER) if (x.from <= yil) d = x;
  return d;
}

/** Kaydırıcının durakları (yerleşim, yangın ve dönem dönüm noktaları). */
export function zamanDuraklari(ek: readonly number[] = []): number[] {
  const s = new Set<number>([ZAMAN_ILK, ZAMAN_SON, ...ek]);
  for (const d of DONEMLER) s.add(d.from);
  for (const f of YANGINLAR) s.add(f.yil);
  return [...s].filter((y) => y >= ZAMAN_ILK && y <= ZAMAN_SON).sort((a, b) => a - b);
}

/** Kaydırıcıda iki yıl arasında geçiş süresi (ms): kısa atlama hızlı, uzun atlama en çok 2,6 sn. */
export function gecisSuresi(a: number, b: number, azalt: boolean): number {
  if (azalt) return 0;
  const d = Math.abs(b - a);
  return Math.round(Math.min(2600, 500 + 260 * Math.log2(1 + d / 5)));
}

/** “İzle” kipi: duraktan durağa geçiş + durakta bekleme (ms). Hareket azaltmada geçiş yok, bekleme uzun. */
export function oynatAdimi(a: number, b: number, azalt: boolean): number {
  return gecisSuresi(a, b, azalt) + (azalt ? 2600 : 1800);
}

// ---------------------------------------------------------------- 1453 sahnesinin öteki yapıları ve surlar

/**
 * 1453 sahnesinde olup hâl anahtarı olmayan yapılar: 1453 biçimleriyle yapım yıllarından bugüne. Osmanlı dönemindeki
 * ekleri (minareler) henüz çizilmedi; kartları bunu söyler (Faz 12'de hâl anahtarına geçecekler).
 */
export type EkYapi = { id: string; not: string };

export const EK_YAPILAR: readonly EkYapi[] = [
  { id: 'ayairini', not: 'Fetihten sonra cephanelik oldu; dış biçimi büyük ölçüde aynı kaldı.' },
  { id: 'kucukayasofya', not: 'Osmanlı döneminde camiye çevrildi; minaresi ve eklerinin hiçbiri bu sahnede çizilmedi.' },
  { id: 'pantokrator', not: 'Fetihten sonra Zeyrek Camii oldu; minaresi bu sahnede çizilmedi.' },
  { id: 'kariye', not: '16. yüzyıl başında camiye çevrildi; minaresi bu sahnede çizilmedi.' },
  { id: 'pammakaristos', not: '16. yüzyıl sonunda Fethiye Camii oldu; minaresi ve değişiklikleri bu sahnede çizilmedi.' },
  { id: 'tekfur', not: 'Osmanlı döneminde saray olarak kullanılmadı, harap kaldı.' },
];

/** Ek yapının zaman sahnesindeki kartı: 1453 kartı, yılları yapımdan bugüne, eksik ekler özette. */
export function ekYapiKarti(id: string): Card | null {
  const c = SAHNE_1453.cards[id];
  const e = EK_YAPILAR.find((x) => x.id === id);
  if (!c || !e) return null;
  return { ...c, id: `ek:${id}`, period: { from: c.period.from, to: ZAMAN_SON }, summary: `${c.summary} ${e.not}` };
}

/**
 * Bugün izi olmayan eski surlar (Faz 11, K-72): hat araştırmadaki tarifin koordinatları (şematik), yıllar kaynaktan.
 * 1453 sahnesinin çizgilerinde yoklar; zaman şehri bunları kendi hattından kurar.
 */
export type EskiSur = {
  key: 'akropol' | 'severus' | 'konstantin';
  ad: string;
  from: number;
  /** Yıkıldığı ya da ortadan kalktığı yıl (bilinmiyorsa şemanın kaldırdığı yıl; kart söyler). */
  to: number;
  /** Zaman listesinde sonunun adı. */
  sonAd: string;
  hat: readonly (readonly [number, number])[];
  /** Duvar yüksekliği ve kalınlığı (m), kule aralığı. */
  h: number;
  t: number;
  every: number;
  kart: Card;
};

const ESKI_SUR_YER: Claim = {
  aspect: 'yer',
  level: 'temsilî',
  sources: ['aTarih', 'wpSurlar'],
  why: 'Bugün izi yok; hat kaynaklardaki tarife göre şematik çizildi.',
};

export const ESKI_SURLAR: readonly EskiSur[] = [
  {
    key: 'akropol',
    ad: 'Byzantion’un akropol suru',
    from: -479,
    to: 196,
    sonAd: 'Severus akropol surunu yıktırdı',
    hat: [
      [41.0158, 28.9772],
      [41.011, 28.979],
      [41.0085, 28.9805],
      [41.006, 28.984],
      [41.008, 28.9872],
    ],
    h: 8,
    t: 3,
    every: 40,
    kart: {
      id: 'sur:akropol',
      name: 'Byzantion’un akropol suru',
      period: { from: -479, to: 196 },
      state: 'bakımlı',
      summary:
        'Patria’ya göre 27 kuleli, en az iki kara kapılı küçük sur. Patria onu Byzas’a bağlar; Janin MÖ 479’dan sonraki Pausanias dönemine ait olduğunu düşünür. Severus 196’da şehri alınca surları yıktırdı.',
      claims: [
        ESKI_SUR_YER,
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpSurlar'], why: 'Bilinmiyor; 8 m çizildi.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpSurlar'], why: '27 kule Patria’dan; kule biçimi bilinmiyor. Yapım yılı tartışmalı (Byzas ya da Pausanias sonrası); yıkım 196 sonrası (Cassius Dio).' },
      ],
      origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
    },
  },
  {
    key: 'severus',
    ad: 'Severus suru',
    from: 200,
    to: 330,
    sonAd: 'Severus suru içeride kaldı (sonu bilinmiyor)',
    hat: [
      [41.017, 28.9725],
      [41.011, 28.9705],
      [41.006, 28.9712],
      [41.004, 28.9735],
      [41.003, 28.976],
    ],
    h: 9,
    t: 3.5,
    every: 45,
    kart: {
      id: 'sur:severus',
      name: 'Severus suru',
      period: { from: 200, to: 330 },
      state: 'bakımlı',
      summary:
        'Severus şehri yeniden kurarken eskisinin 300–400 m batısına yeni bir sur yaptırdı (Zosimos’un tarifi). Ne zaman yıkıldığı bilinmiyor; Konstantin’in suru şehri batıya taşıyınca içeride kaldı. Şema onu 330’dan sonra çizmez.',
      claims: [
        ESKI_SUR_YER,
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpSurlar'], why: 'Bilinmiyor; 9 m çizildi.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpSurlar'], why: 'Zosimos yalnız yolunu tarif eder; kuleler bilinmiyor. Yapım ≈200; sonu bilinmiyor, şema 330’dan sonra çizmez.' },
      ],
      origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
    },
  },
  {
    key: 'konstantin',
    ad: 'Konstantin suru',
    from: 324,
    to: 867,
    sonAd: 'Konstantin suru depremde yıkıldı (Kedrenos)',
    hat: [
      [41.0283, 28.9563],
      [41.0258, 28.9528],
      [41.0197, 28.9468],
      [41.015, 28.942],
      [41.0103, 28.9385],
      [41.005, 28.937],
      [41.0003, 28.9362],
    ],
    h: 10,
    t: 4,
    every: 55,
    kart: {
      id: 'sur:konstantin',
      name: 'Konstantin suru',
      period: { from: 324, to: 867 },
      state: 'bakımlı',
      summary:
        '324’te başladı, oğlu II. Constantius döneminde bitti. Theodosius surlarından sonra ikinci hat olarak kaldı; büyük bölümü 9. yüzyıla dek ayaktaydı. Kedrenos, Exokionion’daki surun 867 depreminde yıkıldığını yazar; sonrasında yalnız izleri kaldı.',
      claims: [
        { ...ESKI_SUR_YER, why: 'Bugün neredeyse izi yok (2018’de Yenikapı’da temelinden bir parça çıktı); hat tarife göre şematik.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpSurlar'], why: 'Bilinmiyor; Theodosius surundan alçak, 10 m çizildi.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpSurlar'], why: 'Kule aralığı bilinmiyor. Başlangıç 324, 867 depremi Kedrenos’ta; şema 867’den sonra çizmez (izleri çizilmedi).' },
      ],
      origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
    },
  },
];

/** Sur hatları: çizgi anahtarı → 1453 kartı ve ayakta olduğu yıllar (katmanlar.ts SUR_YILLARI). */
export const SUR_KARTI: Record<string, string> = {
  kara_ic: 'karasurlari',
  kara_dis: 'karasurlari',
  blakherna: 'blakherna',
  deniz: 'denizsurlari',
  galata: 'galatasurlari',
};

export function surKarti(key: string): Card | null {
  const e = ESKI_SURLAR.find((x) => x.key === key);
  if (e) return e.kart;
  const c = SAHNE_1453.cards[SUR_KARTI[key]];
  const y = SUR_YILLARI[key];
  if (!c || !y) return null;
  const to = y[1] == null ? ZAMAN_SON : y[1] - 1;
  return { ...c, id: `sur:${key}`, period: { from: y[0], to } };
}

// ---------------------------------------------------------------- sahne tanımı

/** Zaman şehrinin kameraları: bütün şehir, yarımada, Galata, Anadolu yakası, yangınların yeri. */
export const ZAMAN_KAMERALARI: CameraPreset[] = [
  { id: 'sehir', label: 'Bütün şehir', lat: 41.0165, lon: 28.9700, y: 0, bearing: 175, elevation: 42, dist: 9800 },
  { id: 'yarimada', label: 'Tarihî yarımada', lat: 41.0120, lon: 28.9550, y: 0, bearing: 170, elevation: 32, dist: 5400 },
  { id: 'surici', label: 'Sur içi yakından', lat: 41.0110, lon: 28.9650, y: 0, bearing: 150, elevation: 30, dist: 2700 },
  { id: 'galata', label: 'Galata ve Pera', lat: 41.0300, lon: 28.9760, y: 0, bearing: 215, elevation: 26, dist: 2800 },
  { id: 'anadolu', label: 'Üsküdar ve Kadıköy', lat: 41.0100, lon: 29.0180, y: 0, bearing: 275, elevation: 26, dist: 4600 },
];

/**
 * Zaman şehrinin sahne tanımı: 1453 sahnesinin arazisi ve verisi (kıyı parçaları yıla göre değişir), kendi
 * kameraları, etiketsiz. Kayıtta (sahneler.ts) değil: zaman sahnesi motorda `kurOzel` ile kurulur.
 */
export const ZAMAN_SAHNE: SahneTanim = {
  ...SAHNE_1453,
  id: 'zaman',
  kunye: {
    title: 'Şehrin zamanı',
    line: 'Canlandırma · MÖ 700 – bugün · kaynaklara dayalı maket',
    note: 'Evler temsilî: dönemin stil karışımıyla kuralla dizildi. Simge yapılar hâl anahtarından; biçimi bilinmeyenler saydam.',
  },
  cameras: ZAMAN_KAMERALARI,
  labels: [],
};
