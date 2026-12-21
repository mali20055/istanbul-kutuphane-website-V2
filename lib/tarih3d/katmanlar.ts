// /tarih 3B Faz 5 (K-66): şehrin katmanları. Üç veri dosyası (public/tarih3d/katman/) yıla göre okunur:
//   kiyilar.json   bugünkü kara + Sémhur kıyısıyla ayrılmış dolgu ve liman parçaları (scripts/tarih3d/kiyilar.py)
//   yerler.json    Wikidata yerleri: tür, yapım/yıkım yılı ve kesinliği, dönem (scripts/tarih3d/yerler.py)
//   haritalar.json Allmaps’te oturtulmuş eski haritaların izi ve oturtma hatası (scripts/tarih3d/haritalar.py)
// Burada yalnız saf hesap var: hangi yıl hangi parça su, hangi yer ayakta, hangi harita o döneme ait.
// Kurallar Python eşleriyle aynıdır (kiyi.su_mu); birim test aynı sonuçları bekler.
import type { Evidence } from './kanit';

export type Nokta = readonly [number, number];
export type Halka = readonly Nokta[];

/** Haritanın en erken ve en geç yılı (kaydırıcı). Bugün: veri 2026’da toplandı. */
export const ILK_YIL = -700;
export const BUGUN_YIL = 2026;

// ---------- kıyı ----------

export type KiyiDurumu = { id: string; ad: string; yil: readonly [number, number]; not: string };

export type KiyiParcasi = {
  id: string;
  ad: string;
  tur: 'liman' | 'dolgu';
  /** Parçanın kara olduğu ilk yıl; null: bilinmiyor (1900’den önce su sayılır). */
  karaYili: number | null;
  /** Kapanma aralığı: bu aralıkta su çizilir ama “belirsiz” işaretlenir. */
  belirsiz: readonly [number, number] | null;
  kesinlik: Evidence;
  not: string;
  alanHa: number;
  halkalar: Halka[];
};

export type Kiyilar = {
  meta: { kaynak: string; lisans: string; yontem: string; sinir: string; kural: string };
  durumlar: KiyiDurumu[];
  /** Bugünkü kara (çift-tek kuralıyla: iç halkalar göl/koy). */
  bugun: Halka[];
  parcalar: KiyiParcasi[];
};

/** Bilinmeyen kapanma yılı olan limanlar bu yıldan önce su sayılır (kiyi.py ile aynı). */
const BILINMEYEN_SU_SONU = 1900;

export function parcaSuMu(p: Pick<KiyiParcasi, 'karaYili'>, yil: number): boolean {
  return yil < (p.karaYili ?? BILINMEYEN_SU_SONU);
}

export function parcaBelirsizMi(p: Pick<KiyiParcasi, 'belirsiz'>, yil: number): boolean {
  return !!p.belirsiz && yil >= p.belirsiz[0] && yil < p.belirsiz[1];
}

/** Yılın kıyı durumu (K0–K5). Aralık dışı yıl en yakın uçtaki duruma düşer. */
export function kiyiDurumu(durumlar: readonly KiyiDurumu[], yil: number): KiyiDurumu {
  for (const d of durumlar) if (yil >= d.yil[0] && yil < d.yil[1]) return d;
  return yil < durumlar[0].yil[0] ? durumlar[0] : durumlar[durumlar.length - 1];
}

// ---------- yerler ----------

export type YerTuru = { id: string; ad: string };

/** yerler.json satırı: [wikidata, x, z, tur, ad, yapim, yapimKesinlik, yikim, yikimKesinlik, pleiades, yikik, donem] */
export type YerSatiri = readonly [
  number,
  number,
  number,
  number,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  0 | 1,
  0 | 1 | 2 | 3 | 4,
];

export type YerlerDosyasi = {
  meta: { kaynak: string; sinir: string };
  turler: YerTuru[];
  notlar?: Record<string, string>;
  yerler: YerSatiri[];
};

/** 0 yıl, 1 on yıl, 2 yüzyıl, 3 bin yıl. */
export type Kesinlik = 0 | 1 | 2 | 3;

export type Yer = {
  /** Wikidata Q numarası (Q’suz). */
  q: number;
  x: number;
  z: number;
  /** turler[] içindeki sıra. */
  tur: number;
  ad: string;
  yapim: number | null;
  yapimK: Kesinlik | null;
  yikim: number | null;
  yikimK: Kesinlik | null;
  pleiades: number | null;
  yikik: boolean;
  donem: 0 | 1 | 2 | 3 | 4;
  not?: string;
};

export function yerleriAc(d: YerlerDosyasi): Yer[] {
  const notlar = d.notlar ?? {};
  return d.yerler.map((r) => ({
    q: r[0],
    x: r[1],
    z: r[2],
    tur: r[3],
    ad: r[4],
    yapim: r[5],
    yapimK: r[6] as Kesinlik | null,
    yikim: r[7],
    yikimK: r[8] as Kesinlik | null,
    pleiades: r[9],
    yikik: r[10] === 1,
    donem: r[11],
    not: notlar[String(r[0])],
  }));
}

/** Byzantion’un kuruluşu (geleneksel, MÖ ~667/660). */
const KURULUS = -660;
const KONSTANTINOPOLIS = 330;
const FETIH = 1453;
const YENI_CAG = 1800;

export type Baslangic = {
  yil: number;
  /** Yıl Wikidata’dan mı (true), dönemden mi çıkarıldı (false)? */
  kesin: boolean;
  /** Kesin değilse neden bu yıl. */
  neden?: string;
};

/**
 * Yerin haritada ilk görünebileceği yıl. Yapım yılı varsa o; yoksa döneminin başı (en erken hâl):
 * antik/Bizans 330 (Pleiades’te olan antik yer MÖ 660), Osmanlı 1453, 19.–20. yy 1800. Dönemi de bilinmiyorsa null.
 */
export function yerBaslangici(y: Yer): Baslangic | null {
  if (y.yapim != null) return { yil: y.yapim, kesin: true };
  switch (y.donem) {
    case 1:
      return y.pleiades != null
        ? { yil: KURULUS, kesin: false, neden: 'Antik yer (Pleiades); yapım yılı yok, şehrin kuruluşundan beri sayılır.' }
        : { yil: KONSTANTINOPOLIS, kesin: false, neden: 'Bizans üslubu; yapım yılı yok, 330’dan beri sayılır.' };
    case 2:
      return { yil: FETIH, kesin: false, neden: 'Osmanlı üslubu; yapım yılı yok, 1453’ten beri sayılır.' };
    case 3:
      return { yil: FETIH, kesin: false, neden: 'Türünden Osmanlı sayıldı; yapım yılı yok, 1453’ten beri sayılır.' };
    case 4:
      return { yil: YENI_CAG, kesin: false, neden: '19.–20. yüzyıl üslubu; yapım yılı yok, 1800’den beri sayılır.' };
    default:
      return null;
  }
}

export type YerGorunum = 'yilli' | 'donemli' | 'bilinmiyor' | null;

/**
 * Yıl içinde yer nasıl çizilir: yapım yılı belli (dolu), dönemden yerleştirildi (boş), hiç bilinmiyor
 * (yalnız istenirse, boş) ya da hiç (null: henüz yok ya da yıkılmış).
 */
export function yerGorunumu(y: Yer, yil: number, bilinmeyenler = false): YerGorunum {
  if (y.yikim != null && yil >= y.yikim) return null;
  // yıkıldığı bilinen ama yılı olmayan: bugünün haritasında çizilmez
  if (y.yikik && y.yikim == null && yil >= BUGUN_YIL) return null;
  const b = yerBaslangici(y);
  if (!b) return bilinmeyenler ? 'bilinmiyor' : null;
  if (yil < b.yil) return null;
  return b.kesin ? 'yilli' : 'donemli';
}

// ---------- surlar ----------

/**
 * Sémhur’un 1453 çizimindeki sur katmanlarının ayakta olduğu yıllar (son: null = bugün de kalıntısı var).
 * İç kara suru 408–413, dış sur ve hendek 447 depreminden sonra, deniz surları 439 (II. Theodosius);
 * Blakherna duvarı I. Manuel Komnenos (12. yy ortası); Galata surları Cenevizliler (1303’ten), 1864’te yıkıldı.
 */
export const SUR_YILLARI: Readonly<Record<string, readonly [number, number | null]>> = {
  kara_ic: [413, null],
  kara_dis: [447, null],
  deniz: [439, null],
  blakherna: [1150, null],
  galata: [1303, 1864],
};

export function surAyakta(id: string, yil: number): boolean {
  const a = SUR_YILLARI[id];
  return !!a && yil >= a[0] && (a[1] == null || yil < a[1]);
}

// ---------- haritalar ----------

export type EskiHarita = {
  id: string;
  ad: string;
  yil: number | null;
  saglayici: string;
  gorsel: string;
  gorselBoyut: readonly [number, number];
  donusum: string;
  n: number;
  rms: number;
  loo: number | null;
  /** km² */
  alan: number;
  guven: 'iyi' | 'orta' | 'zayıf';
  kullanilir: boolean;
  iz: Halka;
  tarih: string;
  lisans: string;
};

export type HaritalarDosyasi = { meta: { kaynak: string; hata: string; goruntu: string }; haritalar: EskiHarita[] };

/** Yıla yakınlık payı: harita bu kadar yıl önce ya da sonra çizildiyse “yıla yakın” sayılır. */
export const HARITA_PAYI = 40;

/** Harita seçilen yıla yakın mı (± HARITA_PAYI). Yılı bilinmeyen harita hiçbir yıla yakın değildir. */
export function haritaYakin(h: Pick<EskiHarita, 'yil'>, yil: number, pay = HARITA_PAYI): boolean {
  return h.yil != null && Math.abs(h.yil - yil) <= pay;
}

/** Allmaps görüntüleyicisinde haritayı açan adres (anotasyon adresiyle). */
export function allmapsAdresi(id: string): string {
  return `https://viewer.allmaps.org/?url=${encodeURIComponent(`https://annotations.allmaps.org/maps/${id}`)}`;
}

export function wikidataAdresi(q: number): string {
  return `https://www.wikidata.org/wiki/Q${q}`;
}

export function pleiadesAdresi(id: number): string {
  return `https://pleiades.stoa.org/places/${id}`;
}

// ---------- geometri ----------

/** Nokta halka içinde mi (çift-tek kuralı). */
export function halkadaMi(x: number, z: number, h: Halka): boolean {
  let ic = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const [xi, zi] = h[i];
    const [xj, zj] = h[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ic = !ic;
  }
  return ic;
}

/** Nokta halkalar kümesinin içinde mi (çift-tek: iç halka delik). */
export function halkalardaMi(x: number, z: number, hs: readonly Halka[]): boolean {
  let ic = false;
  for (const h of hs) if (halkadaMi(x, z, h)) ic = !ic;
  return ic;
}

// ---------- yazım ----------

/** Onluk ekinin ünlüsü: 1450’ler, 1460’lar (son okunan sözcüğe göre). */
function onlukEki(y: number): string {
  const o = Math.floor(Math.abs(y) / 10) % 10;
  if (o > 0) return [1, 3, 4, 6, 9].includes(o) ? 'lar' : 'ler';
  return 'ler'; // …yüz, …bin
}

/** Yılı kesinliğiyle yaz: 1453, 1450’ler, 15. yüzyıl, MÖ 5. yüzyıl, 2. binyıl. */
export function tarihYaz(yil: number, k: Kesinlik | null = 0): string {
  const mo = yil < 0 ? 'MÖ ' : '';
  if (k === 1) return `${mo}${Math.abs(yil)}’${onlukEki(yil)}`;
  if (k === 2) {
    const c = yil > 0 ? Math.floor((yil - 1) / 100) + 1 : Math.abs(yil) / 100;
    return `${mo}${c}. yüzyıl`;
  }
  if (k === 3) {
    const m = yil > 0 ? Math.floor((yil - 1) / 1000) + 1 : Math.abs(yil) / 1000;
    return `${mo}${m}. binyıl`;
  }
  return `${mo}${Math.abs(yil)}`;
}

/** Kaydırıcının durakları: kıyı durumlarının başları, parçaların kapanma yılları, birkaç dönüm noktası. */
export function duraklar(k: Pick<Kiyilar, 'durumlar' | 'parcalar'>): number[] {
  const s = new Set<number>([ILK_YIL, KURULUS, KONSTANTINOPOLIS, 1204, FETIH, BUGUN_YIL]);
  for (const d of k.durumlar) s.add(d.yil[0]);
  for (const p of k.parcalar) {
    if (p.alanHa < 1) continue;
    if (p.karaYili != null) s.add(p.karaYili);
    if (p.belirsiz) s.add(p.belirsiz[0]);
  }
  return [...s].filter((y) => y >= ILK_YIL && y <= BUGUN_YIL).sort((a, b) => a - b);
}

/** Yıldan sonraki (yon 1) ya da önceki (yon −1) durak; yoksa uç. */
export function sonrakiDurak(ds: readonly number[], yil: number, yon: 1 | -1): number {
  if (yon > 0) return ds.find((d) => d > yil) ?? ds[ds.length - 1];
  for (let i = ds.length - 1; i >= 0; i--) if (ds[i] < yil) return ds[i];
  return ds[0];
}
