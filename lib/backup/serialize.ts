// Panelden alınan tam yedeğin biçimi (Ö7). `scripts/backup.mjs` ile aynı: Timestamp → { __type: 'timestamp',
// value: ISO }, böylece iki yedek aynı araçlarla okunur. Saf fonksiyonlar; testlenir (tests/unit/backup.test.ts).
import { vectorValues } from '@/lib/backend/types';

export const BACKUP_COLLECTIONS = ['books', 'books_trash', 'halls', 'shelves', 'wishlist'] as const;
export type BackupCollection = (typeof BACKUP_COLLECTIONS)[number];

export type BackupFile = {
  generatedAt: string;
  source: 'panel';
  /** Biçim sürümü: alan adları değişirse artar. */
  format: 1;
  collections: BackupCollection[];
  totalDocs: number;
  counts: Partial<Record<BackupCollection, number>>;
  /** Okunamayan koleksiyonlar (ör. kurallar yayınlanmamış): kod → açıklama. */
  missing: Partial<Record<BackupCollection, string>>;
  /** Sunucudan doğrulanmadan cihaz önbelleğinden alınan koleksiyonlar. */
  fromCache: BackupCollection[];
  notes: string[];
  data: Partial<Record<BackupCollection, Record<string, unknown>>>;
};

type Duck = {
  toDate?: () => Date;
  toArray?: () => number[];
  latitude?: unknown;
  longitude?: unknown;
  path?: unknown;
  firestore?: unknown;
};

/** Firestore değerini JSON'a uygun hale getirir. Vektörler (Kâtip) yedeğe alınmaz, yerine boyutu yazılır. */
export function serializeValue(value: unknown): unknown {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'object') return typeof value === 'number' && !Number.isFinite(value) ? null : value;
  const v = value as Duck;
  if (typeof v.toDate === 'function') {
    const d = v.toDate();
    return { __type: 'timestamp', value: Number.isNaN(d.getTime()) ? null : d.toISOString() };
  }
  const vec = typeof v.toArray === 'function' ? v.toArray() : vectorValues(value);
  if (vec) return { __type: 'vector', dimensions: vec.length, omitted: true };
  if (typeof v.latitude === 'number' && typeof v.longitude === 'number' && Object.keys(value).length <= 2) {
    return { __type: 'geopoint', latitude: v.latitude, longitude: v.longitude };
  }
  if (typeof v.path === 'string' && v.firestore) return { __type: 'reference', path: v.path };
  if (Array.isArray(value)) return value.map(serializeValue);
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(value)) out[k] = serializeValue(x);
  return out;
}

export function serializeDocs(entries: Iterable<readonly [string, Record<string, unknown>]>) {
  const out: Record<string, unknown> = {};
  for (const [id, data] of entries) out[id] = serializeValue(data);
  return out;
}

export const BACKUP_NOTES = [
  'Kitaplar olduğu gibi yedeklenir: fiyatlar ve uygulamanın bilmediği eski alanlar dahil.',
  'Kapak fotoğrafları Storage’dadır, bu dosyada yalnız bağlantıları vardır.',
  'Kâtip vektörleri yedeğe alınmaz ({ __type: "vector", omitted: true }); book_vectors koleksiyonunda durur ve yeniden üretilebilir.',
];

/** Son yedekten bu yana geçen gün (yerel takvime göre değil, 24 saatlik dilimlerle). */
export function daysSince(iso: string | null | undefined, now = Date.now()): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((now - t) / 864e5));
}

/** Hatırlatma eşiği: bu kadar gün geçince panel uyarır. */
export const REMIND_AFTER_DAYS = 30;
