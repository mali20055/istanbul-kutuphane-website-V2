'use client';
// Kitap yazmaları (ARCHITECTURE.md §5, ADD_BOOK.md §4, §9). Tümü merge ile; bilinmeyen alanlar korunur.
// Firestore alan adları değişmez (K-08): current_value, location, categories.
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { booksStore, trashStore } from './store';
import { refreshBookVector } from '@/lib/katip/client';
import type { Book } from './schema';
import { normalizeIsbn } from './mutations-shared';

/** Formdan gelen düzenlenebilir alanlar (uygulama adlarıyla). */
export type BookInput = {
  title: string;
  author: string;
  publisher: string;
  year: number | null;
  pages: number | null;
  size: string;
  price: number | null;
  currentValue: number | null;
  description: string;
  location: string;
  tags: string[];
  topics: string[];
  /** Koleksiyon anahtarı (K-28). */
  collection: string;
  /** 13 haneli tiresiz ISBN; geçersiz eski değer olduğu gibi (K-29). */
  isbn: string;
};

const FIELD_MAP: Record<keyof BookInput, string> = {
  title: 'title',
  author: 'author',
  publisher: 'publisher',
  year: 'year',
  pages: 'pages',
  size: 'size',
  price: 'price',
  currentValue: 'current_value',
  description: 'description',
  location: 'location',
  tags: 'tags',
  topics: 'categories',
  collection: 'collection',
  isbn: 'isbn',
};

function same(a: unknown, b: unknown) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/** Sadece değişen alanları Firestore adlarıyla döndürür (ADD_BOOK.md §9). */
export function diffBook(before: Partial<BookInput> | null, after: BookInput): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(FIELD_MAP) as (keyof BookInput)[]) {
    if (before && same(before[key], after[key])) continue;
    out[FIELD_MAP[key]] = after[key];
  }
  // Eski kayıtlarla tutarlılık: yılı bilinmeyen kitaplarda veri 0 (okuyucu 0 → null).
  if ('year' in out && after.year === null) out.year = 0;
  return out;
}

export function bookToInput(b: Book): BookInput {
  return {
    title: b.title,
    author: b.author,
    publisher: b.publisher,
    year: b.year,
    pages: b.pages,
    size: b.size,
    price: b.price,
    currentValue: b.currentValue,
    description: b.description,
    location: b.location,
    tags: b.tags,
    topics: b.topics,
    collection: b.collection,
    isbn: normalizeIsbn(b.isbn),
  };
}

export async function newBookId() {
  return (await getBackend()).newId('books');
}

export async function addBook(
  id: string,
  input: BookInput,
  cover: { imageUrl: string; thumbUrl: string; coverPath: string; coverColor?: string | null; pending?: boolean } | null,
  /** Raf sayımından gelen ek alanlar (isbn, shelfPos) ve aynı işlemde yapılacak yazmalar (bekleyeni silme). */
  extra: { fields?: Record<string, unknown>; ops?: WriteOp[] } = {},
) {
  const backend = await getBackend();
  const data: Record<string, unknown> = {
    ...diffBook(null, input),
    id,
    imageUrl: cover?.imageUrl ?? '',
    thumbUrl: cover?.thumbUrl ?? '',
    coverPath: cover?.coverPath ?? '',
    coverSyncStatus: cover?.pending ? 'pending' : cover ? 'synced' : 'failed',
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };
  if (cover?.coverColor) data.coverColor = cover.coverColor;
  Object.assign(data, extra.fields);
  const res = await backend.commit([{ kind: 'set', col: 'books', id, data, merge: true }, ...(extra.ops ?? [])]);
  if (input.description.trim()) void refreshBookVector(id, input.title, input.description);
  return res;
}

/** Değişen alanları yazar. `changed: false`: yazılacak bir şey yoktu. `synced: false`: yazma cihazda kuyrukta. */
export async function updateBook(id: string, before: BookInput, after: BookInput, extra: Record<string, unknown> = {}) {
  const changed: Record<string, unknown> = { ...diffBook(before, after), ...extra };
  if (!Object.keys(changed).length) return { changed: false, synced: true };
  // Raf değişti: sayımdaki raf içi sıra artık geçersiz.
  if ('location' in changed) changed.shelfPos = DELETE_FIELD;
  const backend = await getBackend();
  const res = await backend.commit([{ kind: 'set', col: 'books', id, data: { ...changed, updatedAt: SERVER_TIME }, merge: true }]);
  // Vektör metni açıklamadan (ve ayara göre addan) kurulur: ikisinden biri değiştiyse yenile.
  if (before.description !== after.description || before.title !== after.title) void refreshBookVector(id, after.title, after.description);
  return { changed: true, synced: res.synced };
}

export async function setCover(id: string, cover: { imageUrl: string; thumbUrl: string; coverPath: string; coverColor?: string | null }) {
  const backend = await getBackend();
  await backend.commit([
    {
      kind: 'set',
      col: 'books',
      id,
      data: { ...cover, coverColor: cover.coverColor ?? DELETE_FIELD, coverSyncStatus: 'synced', updatedAt: SERVER_TIME },
      merge: true,
    },
  ]);
}

/** Çöp kutusuna taşı: tek toplu yazmada books_trash'e tam kopya + books'tan sil (K-11). */
export async function trashBooks(ids: string[]) {
  const backend = await getBackend();
  const ops: WriteOp[] = [];
  for (const id of ids) {
    const raw = booksStore.raw(id);
    if (!raw) continue;
    lastTrashed.set(id, { raw });
    ops.push({ kind: 'set', col: 'books_trash', id, data: { ...raw, deletedAt: SERVER_TIME }, merge: false });
    ops.push({ kind: 'delete', col: 'books', id });
  }
  if (!ops.length) throw new Error('Taşınacak kitap bulunamadı');
  return backend.commit(ops);
}

export async function restoreBooks(ids: string[]) {
  const backend = await getBackend();
  const ops: WriteOp[] = [];
  for (const id of ids) {
    const t = trashStore.raw(id) ? { raw: trashStore.raw(id)! } : lastTrashed.get(id);
    if (!t) continue;
    const raw = { ...t.raw };
    delete raw.deletedAt;
    delete raw.mergedInto; // çift kayıt birleştirmesinden gelen not (Ö5)
    ops.push({ kind: 'set', col: 'books', id, data: { ...raw, updatedAt: SERVER_TIME }, merge: false });
    ops.push({ kind: 'delete', col: 'books_trash', id });
  }
  // Hiçbir kopya bulunamadıysa "geri yüklendi" demek yanlış olur: hatayı yukarı bildir.
  if (!ops.length) throw new Error('Geri yüklenecek kopya bulunamadı');
  return backend.commit(ops);
}

/** Kalıcı silme: sadece çöp kutusundan, ayrı onayla (CLAUDE.md §4). Kapak dosyaları da silinir. */
export async function purgeBooks(ids: string[]) {
  // Güvenlik: yalnızca gerçekten çöp kutusunda olan kayıtlar. Raftaki bir kitabın kapağı asla silinmez.
  const inTrash = ids.filter((id) => trashStore.raw(id) && !booksStore.raw(id));
  if (!inTrash.length) throw new Error('Çöp kutusunda silinecek kayıt yok');
  ids = inTrash;
  const backend = await getBackend();
  await backend.commit(
    ids.flatMap((id) => [
      { kind: 'delete' as const, col: 'books_trash' as const, id },
      { kind: 'delete' as const, col: 'book_vectors' as const, id },
    ]),
  );
  await Promise.allSettled(ids.map((id) => backend.deleteCover(id)));
}

/** Toplu raf ataması (500'lük partiler arka uçta). */
export async function assignShelf(ids: string[], shelfId: string) {
  const backend = await getBackend();
  // Raf içi sıra (sayım) yeni rafta geçersiz: silinir; sayım ekranı yeniden numaralar.
  return backend.commit(
    ids.map((id) => ({ kind: 'set' as const, col: 'books' as const, id, data: { location: shelfId, shelfPos: DELETE_FIELD, updatedAt: SERVER_TIME }, merge: true })),
  );
}

/** Toplu koleksiyon değişikliği (K-28). Yalnız `collection` alanı yazılır. */
export async function setCollection(ids: string[], collection: string) {
  const backend = await getBackend();
  return backend.commit(ids.map((id) => ({ kind: 'set' as const, col: 'books' as const, id, data: { collection, updatedAt: SERVER_TIME }, merge: true })));
}

export async function setTags(changes: { id: string; tags: string[] }[]) {
  const backend = await getBackend();
  return backend.commit(changes.map(({ id, tags }) => ({ kind: 'set' as const, col: 'books' as const, id, data: { tags, updatedAt: SERVER_TIME }, merge: true })));
}

// Geri al: çöp kutusu dinlenmiyorken de son taşınanların ham kopyası bellekte.
const lastTrashed = new Map<string, { raw: Record<string, unknown> }>();
