'use client';
// Kayda yalnız ISBN yazma (K-56 rafsız ISBN girişi; K-47 Sahaf modu da kullanır).
// Kitapta YALNIZ `isbn` ve `updatedAt` yazılır (merge): raf, sıra ve öteki alanlara dokunulmaz.
// Kayıtta başka bir ISBN varsa ancak açık onayla (`replace`) değiştirilir. Her yazma geri alınabilir:
// önceki ham değer saklanır; ISBN o zamandan beri değiştiyse geri alma yapılmaz (bayat geri alma).
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME, type CommitResult } from '@/lib/backend/types';
import { booksStore } from '@/lib/books/store';
import { isbnKey } from '@/lib/isbn';

/** Yazmadan önceki `isbn` alanı: alan hiç yoksa `absent`. JSON'a yazılabilir (oturum listesinde saklanır). */
export type IsbnPrev = { absent: true } | { absent: false; value: unknown };

export type IsbnWrite = { bookId: string; isbn: string; prev: IsbnPrev };

export class IsbnWriteError extends Error {
  constructor(
    message: string,
    readonly kind: 'yok' | 'ayni' | 'baska',
  ) {
    super(message);
    this.name = 'IsbnWriteError';
  }
}

/**
 * Kitabın kaydına ISBN'i yazar (`isbn` 13 haneli kanonik biçimde gelir). Yazma yerelde anında görünür;
 * `saved` sunucu onayında (ya da onay gecikirse "cihazda kuyrukta" sonucuyla) çözülür.
 * Kayıtta aynı ISBN zaten varsa ya da başka ISBN varken `replace` verilmemişse yazmaz, hata atar.
 */
export function setIsbn(bookId: string, isbn: string, opts: { replace?: boolean } = {}): { write: IsbnWrite; saved: Promise<CommitResult> } {
  const book = booksStore.get(bookId);
  if (!book) throw new IsbnWriteError('Kitap bulunamadı (silinmiş olabilir).', 'yok');
  if (book.isbn && isbnKey(book.isbn) === isbn) throw new IsbnWriteError('Bu ISBN bu kayıtta zaten yazılı.', 'ayni');
  if (book.isbn && !opts.replace) throw new IsbnWriteError('Bu kitabın kaydında başka bir ISBN var.', 'baska');
  const raw = (booksStore.raw(bookId) ?? {}) as Record<string, unknown>;
  const prev: IsbnPrev = 'isbn' in raw ? { absent: false, value: raw.isbn } : { absent: true };
  const saved = getBackend().then((b) => b.commit([{ kind: 'set', col: 'books', id: bookId, data: { isbn, updatedAt: SERVER_TIME }, merge: true }]));
  return { write: { bookId, isbn, prev }, saved };
}

/** Yazma hâlâ kaydın son durumu mu (ISBN o zamandan beri değişmedi mi)? */
export function isbnWriteIsCurrent(w: IsbnWrite): boolean {
  const now = booksStore.get(w.bookId);
  return !!now && isbnKey(now.isbn) === w.isbn;
}

/** Geri al: ISBN o zamandan beri değişmediyse eski hâline döner (önceden yoksa alan silinir). Yapılmadıysa `false`. */
export async function undoIsbn(w: IsbnWrite): Promise<boolean> {
  if (!isbnWriteIsCurrent(w)) return false;
  const value = w.prev.absent ? DELETE_FIELD : w.prev.value;
  await (await getBackend()).commit([{ kind: 'set', col: 'books', id: w.bookId, data: { isbn: value, updatedAt: SERVER_TIME }, merge: true }]);
  return true;
}
