'use client';
// Sahaf modunda onaylanan eşleşme: kitabın kaydında ISBN yoksa okutulan ISBN yazılır (yalnız `isbn`, merge).
// Böylece veri her taramada biraz daha iyileşir (Ö1). Kayıtta ISBN varsa asla üzerine yazılmaz.
// Yazma ve geri alma rafsız ISBN girişiyle ortak (lib/isbn-entry/mutations.ts).
import { setIsbn, undoIsbn } from '@/lib/isbn-entry/mutations';

export async function writeIsbn(bookId: string, isbn: string) {
  const { write, saved } = setIsbn(bookId, isbn);
  const res = await saved;
  /** Geri al: ISBN o zamandan beri değişmediyse eski hâline döner. */
  return { ...res, undo: () => undoIsbn(write) };
}
