// Veri arka ucu soyutlaması: canlı Firestore/Storage ile geliştirme fixture'ı aynı arayüzü sunar.
// Bileşenler doğrudan Firebase'e değil, bu arayüze (lib/books/mutations.ts üzerinden) konuşur.

export type CollectionName = 'books' | 'books_trash' | 'halls' | 'shelves' | 'book_vectors' | 'books_public' | 'wishlist';

export type RawChange = { type: 'added' | 'modified' | 'removed'; id: string; data?: Record<string, unknown> };

export type RawSnapshot = { changes: RawChange[]; fromCache: boolean; hasPendingWrites: boolean };

/** Toplu yazma işlemi. `data` içinde SERVER_TIME değeri arka uçta sunucu zamanına çevrilir. */
export type WriteOp =
  | { kind: 'set'; col: CollectionName; id: string; data: Record<string, unknown>; merge?: boolean }
  | { kind: 'delete'; col: CollectionName; id: string };

/** Sunucu zamanı yer tutucusu (Firestore'da serverTimestamp(), fixture'da Date.now()). */
export const SERVER_TIME = '__SERVER_TIME__' as const;
/** Alanı silme yer tutucusu (Firestore'da deleteField()). */
export const DELETE_FIELD = '__DELETE_FIELD__' as const;

/** Vektör değeri işareti (Firestore'da vector(), fixture'da düz dizi). */
const VECTOR_KEY = '__vector__';
export type VectorMarker = { [VECTOR_KEY]: number[] };
export const asVector = (values: number[]): VectorMarker => ({ [VECTOR_KEY]: values });
export function vectorValues(v: unknown): number[] | null {
  return v && typeof v === 'object' && Array.isArray((v as VectorMarker)[VECTOR_KEY]) ? (v as VectorMarker)[VECTOR_KEY] : null;
}

/** Düz nesne mi (sınıf örneği, dizi, vektör işareti değil)? */
export function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v) || vectorValues(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

export type UploadProgress = (fraction: number) => void;

export type UploadedCover = { imageUrl: string; thumbUrl: string; coverPath: string };

/**
 * Yazmanın sonucu. `synced: false`: yazma cihazda kuyrukta (çevrimdışı ya da sunucu onayı süresinde gelmedi);
 * Firestore bağlantı gelince kendisi gönderir. Arayüz bunu "kaydedildi" diye değil, dürüstçe bildirir (H3, H4).
 */
export type CommitResult = { synced: boolean };

/** Çok parçalı yazmada bir parça reddedildi: önceki parçalar yazıldı, sonrakiler denenmedi (H24). */
export class CommitError extends Error {
  constructor(
    message: string,
    /** Yazılan (onaylanan) işlem sayısı. */
    readonly committed: number,
    readonly total: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'CommitError';
  }
}

export interface Backend {
  readonly kind: 'live' | 'emulator' | 'fixture';
  subscribe(col: CollectionName, onSnap: (s: RawSnapshot) => void, onError: (e: Error) => void): () => void;
  newId(col: CollectionName): string;
  commit(ops: WriteOp[]): Promise<CommitResult>;
  uploadCover(id: string, full: Blob, thumb: Blob, onProgress?: UploadProgress, signal?: AbortSignal): Promise<UploadedCover>;
  deleteCover(id: string): Promise<void>;
  changePassword(oldPassword: string, newPassword: string): Promise<void>;
  /** Kâtip API'si için kimlik belirteci. */
  idToken(): Promise<string | null>;
}
