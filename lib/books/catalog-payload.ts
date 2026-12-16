// Ziyaretçi kataloğunun taşıma biçimi (Paket C): sunucu (`/api/katalog`) ile istemci aynı türü kullanır.
// Kitaplar `books_public` parçalarından birleşik (fiyatsız, K-26); salon ve raflar herkese açık koleksiyonların
// kendisi. Saf fonksiyonlar; testlenir (tests/unit/public-catalog.test.ts).
import type { RawChange } from '@/lib/backend/types';

export const CATALOG_URL = '/api/katalog';
/** Biçim değişirse artar: eski önbellek kopyası tanınmaz, ağdan yenisi alınır. */
export const CATALOG_VERSION = 1;

export type CatalogPart = 'books' | 'halls' | 'shelves';
export type CatalogDocs = Record<string, Record<string, unknown>>;

export type CatalogPayload = {
  v: typeof CATALOG_VERSION;
  /** Sunucunun Firestore'dan okuduğu an (ms). */
  at: number;
  books: CatalogDocs;
  halls: CatalogDocs;
  shelves: CatalogDocs;
};

function docs(x: unknown): CatalogDocs | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const out: CatalogDocs = {};
  for (const [id, d] of Object.entries(x as Record<string, unknown>)) {
    if (d && typeof d === 'object' && !Array.isArray(d)) out[id] = d as Record<string, unknown>;
  }
  return out;
}

/** Ağdan ya da önbellekten gelen JSON'u doğrular; tanınmazsa null. */
export function parseCatalog(json: unknown): CatalogPayload | null {
  if (!json || typeof json !== 'object') return null;
  const o = json as Record<string, unknown>;
  if (o.v !== CATALOG_VERSION) return null;
  const books = docs(o.books);
  const halls = docs(o.halls);
  const shelves = docs(o.shelves);
  if (!books || !halls || !shelves) return null;
  return { v: CATALOG_VERSION, at: typeof o.at === 'number' ? o.at : 0, books, halls, shelves };
}

/**
 * Yeni kopyayı bilinenle karşılaştırıp depoya değişiklik listesi verir (eklenen, değişen, kalkan).
 * `known` (kimlik → son verilen kayıt) yerinde güncellenir. Değişmeyen kitap listeye girmez: arama dizini yeniden
 * kurulmaz. İlk yüklemede hiçbir kayıt metne çevrilmez (telefonda ~35 ms); metin karşılaştırması yalnız
 * yenilemede, iki kopyada da bulunan kayıtlar için yapılır.
 */
export function diffPart(known: Map<string, Record<string, unknown>>, next: CatalogDocs): RawChange[] {
  const changes: RawChange[] = [];
  const seen = new Set<string>();
  for (const [id, data] of Object.entries(next)) {
    seen.add(id);
    const before = known.get(id);
    if (before === data) continue;
    known.set(id, data);
    if (before === undefined) changes.push({ type: 'added', id, data });
    else if (JSON.stringify(before) !== JSON.stringify(data)) changes.push({ type: 'modified', id, data });
  }
  for (const id of [...known.keys()]) {
    if (seen.has(id)) continue;
    known.delete(id);
    changes.push({ type: 'removed', id });
  }
  return changes;
}
