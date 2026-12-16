'use client';
// Kitaplar ve yan koleksiyonların istemci depoları (ARCHITECTURE.md §5).
import { createCollectionStore, type SyncStatus } from '@/lib/store/collection';
import { coercionReport, toBook, type Book, type ToBookResult } from './schema';
import { toHall, toShelf, type Hall, type Shelf } from '@/lib/shelves/schema';
import { toTrashed, type TrashedBook } from './trash';
import { publicBooksSource, startPublisher, stopPublisher } from './public-sync';
import { cdnSource, onCatalogFailure } from './cdn-source';
import { DATA_SOURCE } from '@/lib/firebase/config';
import { wishStore } from '@/lib/wishlist/store';

export type { SyncStatus };

const collator = new Intl.Collator('tr', { sensitivity: 'base', numeric: true });
const results = new Map<string, ToBookResult>();

export const booksStore = createCollectionStore<Book>(
  'books',
  (id, data) => {
    const r = toBook(id, data);
    results.set(id, r);
    return r.book;
  },
  (a, b) => collator.compare(a.title, b.title),
);
booksStore.onChanges((changes) => {
  for (const c of changes) if (c.type === 'removed') results.delete(c.id);
});

export const trashStore = createCollectionStore<TrashedBook>('books_trash', toTrashed, (a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
export const hallsStore = createCollectionStore<Hall>('halls', toHall, (a, b) => a.order - b.order || collator.compare(a.name, b.name));
export const shelvesStore = createCollectionStore<Shelf>('shelves', toShelf, (a, b) => a.order - b.order || collator.compare(a.code, b.code));

let reported = false;
booksStore.onChanges(() => {
  if (reported || process.env.NODE_ENV === 'production') return;
  queueMicrotask(() => {
    if (reported || booksStore.status().fromCache) return;
    reported = true;
    console.info('[toBook] %d kitap · zorlanan alanlar (belge sayısı):', booksStore.all().length, getCoercionReport());
  });
});

export type LibraryMode = 'owner' | 'public';
let mode: LibraryMode | null = null;
let offCdnFailure: (() => void) | null = null;

/** CDN'deki katalog okunamadı ve cihazda kopyası yok: ziyaretçi eski yoldan okur (Firebase SDK; fiyatsız
 * herkese açık kopya, salon ve raflar). Yalnız bu sayfa oturumu için; bir sonraki açılış yine CDN'i dener. */
function fallBackToFirebase() {
  offCdnFailure?.();
  offCdnFailure = null;
  if (mode !== 'public') return;
  booksStore.stop();
  hallsStore.stop();
  shelvesStore.stop();
  booksStore.setSource(publicBooksSource);
  hallsStore.setSource(null);
  shelvesStore.setSource(null);
  booksStore.start();
  hallsStore.start();
  shelvesStore.start();
}

/** Kitaplığı açar. Sahip: tam `books` (fiyatlar dahil) + herkese açık kopyanın yayımcısı, canlı Firestore.
 * Ziyaretçi: fiyatsız herkese açık kopya (K-26), salon ve raflarla birlikte CDN'den tek JSON (Paket C);
 * Firebase SDK'sı inmez; CDN okunamazsa ve kopya yoksa Firebase'e döner. Geliştirmedeki örnek veri kipinde
 * ziyaretçi kopyayı örnek arka uçtan okur. */
export function startLibrary(next: LibraryMode) {
  if (mode === next) return;
  if (mode) stopLibrary();
  mode = next;
  const cdn = next === 'public' && DATA_SOURCE !== 'fixture';
  booksStore.setSource(next === 'public' ? (cdn ? cdnSource('books') : publicBooksSource) : null);
  hallsStore.setSource(cdn ? cdnSource('halls') : null);
  shelvesStore.setSource(cdn ? cdnSource('shelves') : null);
  if (cdn) offCdnFailure = onCatalogFailure(fallBackToFirebase);
  booksStore.start();
  hallsStore.start();
  shelvesStore.start();
  if (next === 'owner') startPublisher();
}

/** Mod değişince ya da sayfa kapanırken: dinleyiciler kapanır, bellek boşalır (ARCHITECTURE.md §6). */
export function stopLibrary() {
  if (mode === 'owner') stopPublisher();
  offCdnFailure?.();
  offCdnFailure = null;
  mode = null;
  booksStore.stop();
  hallsStore.stop();
  shelvesStore.stop();
  trashStore.stop();
  wishStore.stop();
  results.clear();
  reported = false;
}

export const libraryMode = () => mode;

export function getCoercionReport() {
  return coercionReport(results.values());
}

export const useBooks = booksStore.useList;
export const useBooksMap = booksStore.useMap;
export const useSyncStatus = booksStore.useStatus;
export function useBook(id: string | null | undefined): Book | undefined {
  const map = booksStore.useMap();
  return id ? map.get(id) : undefined;
}
export const useHalls = hallsStore.useList;
export const useShelves = shelvesStore.useList;
export const useShelvesMap = shelvesStore.useMap;
