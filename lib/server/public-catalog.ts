// Ziyaretçi kataloğu, sunucu tarafı (Paket C). `books_public` parçalarını, salonları ve rafları Firestore REST ile
// okur ve tek bir JSON'da birleştirir. Bu koleksiyonlar kurallarda herkese açık (K-26): istek belirteçsiz yapılır,
// sunucuda servis hesabı tutulmaz (K-13). Fiyatlı `books` koleksiyonuna hiç dokunulmaz.
// Yanıtı Vercel'in kenar önbelleği tutar (app/api/katalog/route.ts); Firestore'a her ziyaretçi değil, önbellek
// süresi dolunca tek bir istek gider.
import { EMULATOR_PROJECT_ID } from '@/lib/firebase/config';
import { PUBLIC_COLLECTION, chunkItems } from '@/lib/books/public';
import { CATALOG_VERSION, type CatalogDocs, type CatalogPayload } from '@/lib/books/catalog-payload';

/** Firestore REST değer biçimi (https://firebase.google.com/docs/firestore/reference/rest/v1/Value). */
export type FsValue = {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number | string;
  timestampValue?: string;
  stringValue?: string;
  bytesValue?: string;
  referenceValue?: string;
  geoPointValue?: { latitude?: number; longitude?: number };
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
};

type FsDocument = { name?: string; fields?: Record<string, FsValue> };

/**
 * REST değeri → düz JS. Zaman damgası ISO metni olarak kalır (istemcinin `toMillis`'i okur); tam sayılar sayıya
 * döner. Bilinmeyen biçim (bayt, ileride eklenecek türler) gönderilmez.
 */
export function decodeValue(v: FsValue | undefined): unknown {
  if (!v || typeof v !== 'object') return undefined;
  if ('nullValue' in v) return null;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return Number(v.doubleValue);
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.referenceValue !== undefined) return v.referenceValue;
  if (v.geoPointValue !== undefined) return { latitude: v.geoPointValue.latitude ?? 0, longitude: v.geoPointValue.longitude ?? 0 };
  if (v.arrayValue !== undefined) return (v.arrayValue.values ?? []).map(decodeValue).filter((x) => x !== undefined);
  if (v.mapValue !== undefined) return decodeFields(v.mapValue.fields);
  return undefined;
}

export function decodeFields(fields: Record<string, FsValue> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields ?? {})) {
    const d = decodeValue(v);
    if (d !== undefined) out[k] = d;
  }
  return out;
}

export class CatalogReadError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'CatalogReadError';
  }
}

export type CatalogSource = { base: string };

/**
 * Okunacak Firestore. Canlı proje REST adresi; yerel denemede emülatör (geliştirmede emülatör kipi ya da
 * FIRESTORE_EMULATOR_HOST). Emülatör yalnız `demo-` projesiyle: canlı proje kimliği asla emülatörle karışmaz.
 */
export function catalogSource(env: Record<string, string | undefined> = process.env): CatalogSource | null {
  const devEmulator = env.NODE_ENV !== 'production' && env.NEXT_PUBLIC_DATA_SOURCE === 'emulator';
  const emulatorHost = env.FIRESTORE_EMULATOR_HOST || (devEmulator ? '127.0.0.1:8080' : '');
  if (emulatorHost) {
    const project = devEmulator ? EMULATOR_PROJECT_ID : env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || EMULATOR_PROJECT_ID;
    if (project.startsWith('demo-')) return { base: `http://${emulatorHost}/v1/projects/${project}/databases/(default)/documents` };
  }
  if (env.NODE_ENV !== 'production' && env.NEXT_PUBLIC_DATA_SOURCE === 'fixture') return null; // örnek veri istemcide
  const project = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project) return null;
  return { base: `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents` };
}

type Fetch = typeof fetch;

/** Bir koleksiyonun bütün belgeleri (sayfalı). */
export async function listCollection(src: CatalogSource, col: string, signal?: AbortSignal, fetchImpl: Fetch = fetch) {
  const out: { id: string; data: Record<string, unknown> }[] = [];
  let token = '';
  for (let page = 0; page < 100; page++) {
    const url = `${src.base}/${col}?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`;
    const res = await fetchImpl(url, { signal, cache: 'no-store' });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      // Ayrıntı yalnız sunucu günlüğüne (kural reddi, kota); istemciye kısa durum gider.
      console.error('[katalog] Firestore okunamadı', col, res.status, text.slice(0, 300));
      throw new CatalogReadError(res.status, `${col} okunamadı`);
    }
    const json = (await res.json()) as { documents?: FsDocument[]; nextPageToken?: string };
    for (const d of json.documents ?? []) {
      if (typeof d.name !== 'string') continue;
      out.push({ id: d.name.slice(d.name.lastIndexOf('/') + 1), data: decodeFields(d.fields) });
    }
    if (!json.nextPageToken) return out;
    token = json.nextPageToken;
  }
  throw new CatalogReadError(500, `${col}: sayfa sınırı aşıldı`);
}

/** Üç koleksiyonu birlikte okur; biri başarısızsa hepsi başarısız (yarım katalog gösterilmez). */
export async function readPublicCatalog(src: CatalogSource, signal?: AbortSignal, fetchImpl: Fetch = fetch): Promise<CatalogPayload> {
  const [chunks, halls, shelves] = await Promise.all([
    listCollection(src, PUBLIC_COLLECTION, signal, fetchImpl),
    listCollection(src, 'halls', signal, fetchImpl),
    listCollection(src, 'shelves', signal, fetchImpl),
  ]);
  const books: CatalogDocs = {};
  // Parça adı sırasıyla: aynı kitap iki parçada görünürse (yayımlama sırasında) sonuç her seferinde aynı olsun.
  for (const c of [...chunks].sort((a, b) => a.id.localeCompare(b.id))) Object.assign(books, chunkItems(c.data));
  const byId = (rows: { id: string; data: Record<string, unknown> }[]) => Object.fromEntries(rows.map((r) => [r.id, r.data]));
  return { v: CATALOG_VERSION, at: Date.now(), books, halls: byId(halls), shelves: byId(shelves) };
}
