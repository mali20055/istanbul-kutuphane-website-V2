'use client';
// Sahaf modunda onaylanan eşleşme: kitabın kaydında ISBN yoksa okutulan ISBN yazılır (yalnız `isbn`, merge).
// Böylece veri her taramada biraz daha iyileşir (Ö1). Kayıtta ISBN varsa asla üzerine yazılmaz.
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME } from '@/lib/backend/types';
import { booksStore } from '@/lib/books/store';
import { isbnKey } from '@/lib/isbn';

export async function writeIsbn(bookId: string, isbn: string) {
  const book = booksStore.get(bookId);
  if (!book) throw new Error('Kitap bulunamadı');
  if (book.isbn) throw new Error('Bu kitabın kaydında zaten ISBN var');
  const raw = booksStore.raw(bookId);
  const prev = raw && 'isbn' in raw ? raw.isbn : undefined;
  const backend = await getBackend();
  const res = await backend.commit([{ kind: 'set', col: 'books', id: bookId, data: { isbn, updatedAt: SERVER_TIME }, merge: true }]);
  /** Geri al: ISBN o zamandan beri değişmediyse eski hâline döner. */
  const undo = async () => {
    const now = booksStore.get(bookId);
    if (!now || isbnKey(now.isbn) !== isbn) return false;
    await backend.commit([{ kind: 'set', col: 'books', id: bookId, data: { isbn: prev === undefined ? DELETE_FIELD : prev, updatedAt: SERVER_TIME }, merge: true }]);
    return true;
  };
  return { ...res, undo };
}
