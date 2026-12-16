'use client';
// Raf sayımı yazmaları. Kitapta YALNIZCA isbn, location (raf kimliği), shelfPos ve updatedAt yazılır (merge);
// diğer alanlara dokunulmaz. Her yerleştirme geri alınabilir: önceki ham değerler saklanır.
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME, type CommitResult, type WriteOp } from '@/lib/backend/types';
import { booksStore, shelvesStore } from '@/lib/books/store';
import { isbnKey } from '@/lib/isbn';

const TRACKED = ['isbn', 'location', 'shelfPos'] as const;
type Tracked = (typeof TRACKED)[number];

/** Geri alma kaydı: kitabın yerleştirmeden önceki ham alanları (alan yoksa `undefined`). */
export type Placement = {
  bookId: string;
  shelfId: string;
  pos: number;
  isbn: string | null;
  prev: Partial<Record<Tracked, unknown>> & { absent: Tracked[] };
};

function snapshot(bookId: string): Placement['prev'] {
  const raw = (booksStore.raw(bookId) ?? {}) as Record<string, unknown>;
  const prev: Placement['prev'] = { absent: [] };
  for (const k of TRACKED) {
    if (k in raw) prev[k] = raw[k];
    else prev.absent.push(k);
  }
  return prev;
}

/** Rafta sıradaki boş numara: raftaki kitaplar ve bekleyen okutmalar içinde en büyük sıra + 1. */
export function nextPos(shelfId: string, issued = 0): number {
  let max = issued;
  for (const b of booksStore.all()) if (b.location === shelfId && b.shelfPos != null && b.shelfPos > max) max = b.shelfPos;
  for (const p of shelvesStore.get(shelfId)?.pending ?? []) if (p.pos != null && p.pos > max) max = p.pos;
  return Math.floor(max) + 1;
}

function placeOp(bookId: string, shelfId: string, pos: number, isbn: string | null): WriteOp {
  const data: Record<string, unknown> = { location: shelfId, shelfPos: pos, updatedAt: SERVER_TIME };
  if (isbn) data.isbn = isbn;
  return { kind: 'set', col: 'books', id: bookId, data, merge: true };
}

/**
 * Kitabı rafa (ve sıraya) yerleştirir; ISBN verilmişse onu da yazar.
 * Geri alma kaydı hemen döner; `saved` sunucu onayında (ya da onay gecikirse "cihazda kuyrukta" sonucuyla)
 * çözülür. Sayım ekranı onu beklemez (zayıf sinyalde okutma yavaşlamasın): yazma yerelde anında görünür,
 * hata olursa satır "kaydedilemedi" olur.
 */
export function placeBook(bookId: string, shelfId: string, pos: number, isbn: string | null, pendingKey?: string): { placement: Placement; saved: Promise<CommitResult> } {
  const placement: Placement = { bookId, shelfId, pos, isbn, prev: snapshot(bookId) };
  const ops: WriteOp[] = [placeOp(bookId, shelfId, pos, isbn)];
  if (pendingKey) ops.push(pendingOp(shelfId, pendingKey, DELETE_FIELD));
  const saved = getBackend().then((b) => b.commit(ops));
  return { placement, saved };
}

/**
 * Yerleştirme hâlâ kitabın son durumu mu? Kitap o zamandan beri başka rafa ya da sıraya konduysa geri alma
 * o sonraki işlemi bozar (bayat geri alma): o zaman geri alınmaz.
 */
export function placementIsCurrent(p: Placement): boolean {
  const b = booksStore.get(p.bookId);
  return !!b && b.location === p.shelfId && b.shelfPos === p.pos;
}

/** Yerleştirmeyi geri alır: üç alan eski hâline döner (önceden yoksa silinir). */
export async function undoPlacement(p: Placement) {
  const data: Record<string, unknown> = { updatedAt: SERVER_TIME };
  for (const k of TRACKED) data[k] = p.prev.absent.includes(k) ? DELETE_FIELD : p.prev[k];
  await (await getBackend()).commit([{ kind: 'set', col: 'books', id: p.bookId, data, merge: true }]);
}

function pendingOp(shelfId: string, key: string, value: unknown): WriteOp {
  return { kind: 'set', col: 'shelves', id: shelfId, data: { pending: { [key]: value } }, merge: true };
}

const newKey = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Eşleşmeyen okutmayı rafın bekleme listesine yazar (sırası ayrılır, kitap sonra eşleştirilir). */
export function addPending(shelfId: string, isbn: string, pos: number | null): { key: string; saved: Promise<CommitResult> } {
  const key = newKey();
  const saved = getBackend().then((b) => b.commit([pendingOp(shelfId, key, { isbn, pos, at: SERVER_TIME })]));
  return { key, saved };
}

export async function dropPending(shelfId: string, key: string) {
  await (await getBackend()).commit([pendingOp(shelfId, key, DELETE_FIELD)]);
}

/** Bu ISBN'i (13 haneli kanonik) kayıtlı kitaplar: aynı kitabın birden çok nüshası olabilir. */
export function findByIsbn(isbn: string) {
  return booksStore.all().filter((b) => b.isbn && isbnKey(b.isbn) === isbn);
}

export type PlaceItem = { bookId: string; pos: number; isbn: string | null };

/**
 * Fotoğrafla sayımın toplu kaydı: bütün kitaplar tek yazmada (≤450'lik parçalar) rafa ve sıraya konur.
 * Her kitabın önceki alanları saklanır; `undoMany` hepsini birlikte geri alır.
 */
export function placeMany(shelfId: string, items: PlaceItem[]): { placements: Placement[]; saved: Promise<CommitResult> } {
  const seen = new Set<string>();
  for (const it of items) {
    if (seen.has(it.bookId)) throw new Error('Aynı kitap iki kez seçilmiş');
    seen.add(it.bookId);
  }
  const placements = items.map<Placement>((it) => ({ bookId: it.bookId, shelfId, pos: it.pos, isbn: it.isbn, prev: snapshot(it.bookId) }));
  const ops = items.map((it) => placeOp(it.bookId, shelfId, it.pos, it.isbn));
  const saved = getBackend().then((b) => b.commit(ops));
  return { placements, saved };
}

/** Toplu geri alma: o zamandan beri başka yere konmuş kitaplar atlanır (bayat geri alma). */
export async function undoMany(placements: Placement[]): Promise<{ undone: number; skipped: number }> {
  const current = placements.filter(placementIsCurrent);
  const ops: WriteOp[] = current.map((p) => {
    const data: Record<string, unknown> = { updatedAt: SERVER_TIME };
    for (const k of TRACKED) data[k] = p.prev.absent.includes(k) ? DELETE_FIELD : p.prev[k];
    return { kind: 'set', col: 'books', id: p.bookId, data, merge: true };
  });
  if (ops.length) await (await getBackend()).commit(ops);
  return { undone: current.length, skipped: placements.length - current.length };
}
