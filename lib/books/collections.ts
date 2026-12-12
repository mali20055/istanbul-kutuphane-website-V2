// Koleksiyonlar (K-28): kitaplığın ayrı tutulan bölümleri. Etiketten farklı: her kitap tam olarak
// BİR koleksiyondadır ve Envanter varsayılan olarak yalnız İstanbul koleksiyonunu gösterir; koleksiyonlar
// birbirine karışmaz. Firestore alanı `collection` (anahtar). Alanı olmayan eski kayıtlar İstanbul sayılır.
// Yeni koleksiyon eklemek: bu listeye bir satır (anahtar bir kez verilince değişmez, ad değişebilir).

export type CollectionInfo = { key: string; name: string; hint: string; /** Sekme gibi dar yerler için. */ short?: string };

export const DEFAULT_COLLECTION = 'istanbul';

export const COLLECTIONS: CollectionInfo[] = [
  { key: 'istanbul', name: 'İstanbul', hint: 'İstanbul konulu kitaplar' },
  { key: 'boyut', name: 'Boyut Yayınları', short: 'Boyut', hint: 'Boyut Yayın Grubu kitapları' },
  { key: 'hasan-ali-yucel', name: 'Hasan Ali Yücel Klasikleri', short: 'Hasan Ali Yücel', hint: 'Türkiye İş Bankası Kültür Yayınları dizisi' },
  { key: 'ataturk', name: 'Atatürk', hint: 'Atatürk konulu kitaplar' },
  { key: 'imaj', name: 'İmaj', hint: 'İmaj kitapları' },
];

const BY_KEY = new Map(COLLECTIONS.map((c) => [c.key, c]));

/** Bilinmeyen anahtar (ör. elle yazılmış) olduğu gibi gösterilir; asla kaybolmaz. */
export function collectionName(key: string): string {
  return BY_KEY.get(key)?.name ?? key;
}

export function collectionShortName(key: string): string {
  const c = BY_KEY.get(key);
  return c ? (c.short ?? c.name) : key;
}

export function isKnownCollection(key: string) {
  return BY_KEY.has(key);
}

/** Ham değer → anahtar. Boş/eksik → İstanbul. Baş/son boşluk ve büyük harf farkı yok sayılır. */
export function normalizeCollection(v: unknown): string {
  if (typeof v !== 'string') return DEFAULT_COLLECTION;
  const k = v.trim().toLocaleLowerCase('tr-TR');
  return k || DEFAULT_COLLECTION;
}

/** Sıralı anahtar listesi: önce bilinenler (kayıt sırasıyla), sonra bilinmeyenler (alfabetik). */
export function orderCollections(keys: Iterable<string>): string[] {
  const set = new Set(keys);
  const known = COLLECTIONS.map((c) => c.key).filter((k) => set.has(k));
  const unknown = [...set].filter((k) => !BY_KEY.has(k)).sort((a, b) => a.localeCompare(b, 'tr'));
  return [...known, ...unknown];
}
