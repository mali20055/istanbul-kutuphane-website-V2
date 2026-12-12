// Herkese açık katalog kopyası (K-26). Ziyaretçiler `books`'u değil, fiyatları çıkarılmış bu kopyayı okur.
// Firestore kuralları alan gizleyemez: `books` herkese açılsaydı fiyatlar da açılırdı. Bu yüzden kitaplar
// 16 parça belgede (`books_public/p00` … `p15`) yalnız izinli alanlarla tutulur. Ziyaretçi 16 belge okur
// (2.300 belge yerine): hızlı açılır, okuma kotası korunur.
// Saf fonksiyonlar; testlenir (tests/unit/public-books.test.ts).

export const PUBLIC_COLLECTION = 'books_public' as const;
export const PUBLIC_CHUNKS = 16;

/** Ziyaretçiye giden alanlar. Fiyat (`price`, `current_value`), vektör ve bilinmeyen alanlar gitmez. */
export const PUBLIC_FIELDS = [
  'title',
  'author',
  'publisher',
  'year',
  'pages',
  'size',
  'description',
  'isbn',
  'imageUrl',
  'thumbUrl',
  'coverPath',
  'coverColor',
  'coverSyncStatus',
  'location',
  'shelfPos',
  'categories',
  'tags',
  'collection',
  'createdAt',
  'updatedAt',
] as const;

export type PublicRecord = Record<string, unknown>;
export type Chunks = Record<string, Record<string, PublicRecord>>;

export const chunkIds = () => Array.from({ length: PUBLIC_CHUNKS }, (_, i) => `p${String(i).padStart(2, '0')}`);

/** Kitap kimliğinden parça adı (FNV-1a; kimlik değişmedikçe parça değişmez). */
export function chunkOf(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `p${String((h >>> 0) % PUBLIC_CHUNKS).padStart(2, '0')}`;
}

/** Firestore Timestamp, ms sayı ya da ISO metni → ms. */
function millis(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : null;
  }
  if (v && typeof v === 'object') {
    const o = v as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof o.toMillis === 'function') return o.toMillis();
    if (typeof o.seconds === 'number') return o.seconds * 1000 + Math.round((o.nanoseconds ?? 0) / 1e6);
  }
  return null;
}

function plain(v: unknown): unknown {
  if (v == null) return undefined;
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.filter((x) => typeof x === 'string' || typeof x === 'number');
  return undefined; // iç içe nesneler (bilinmeyen biçim) gönderilmez
}

/** Ham `books` belgesinden ziyaretçi kaydı. Boş alanlar yazılmaz (belge küçük kalır). */
export function toPublicRecord(raw: Record<string, unknown>): PublicRecord {
  const out: PublicRecord = {};
  for (const k of PUBLIC_FIELDS) {
    const v = k === 'createdAt' || k === 'updatedAt' ? millis(raw[k]) ?? undefined : plain(raw[k]);
    if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) continue;
    out[k] = v;
  }
  // Kâtip anlam araması hangi kitapların vektörü olduğunu bilir; vektörün kendisi gitmez.
  if (raw.descriptionEmbedding != null) out.hasEmbedding = true;
  return out;
}

export function buildChunks(entries: Iterable<[string, Record<string, unknown>]>): Chunks {
  const chunks: Chunks = Object.fromEntries(chunkIds().map((c) => [c, {}]));
  for (const [id, raw] of entries) chunks[chunkOf(id)][id] = toPublicRecord(raw);
  return chunks;
}

/** Anahtarları sıralı JSON: yayımlanmış parça ile hesaplanan parça karşılaştırılır. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Parça belgesinin `items` haritası (bozuksa boş). */
export function chunkItems(data: Record<string, unknown> | undefined): Record<string, PublicRecord> {
  const items = data?.items;
  return items && typeof items === 'object' && !Array.isArray(items) ? (items as Record<string, PublicRecord>) : {};
}
