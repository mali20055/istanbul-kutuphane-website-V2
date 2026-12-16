// Fotoğrafla sayımın kontrol listesi: her fotoğrafın durumu, eşleşmesi ve kaydedilecek değerler. Saf (testli).
import type { KunyeRead } from '@/lib/kunye/read';
import { isbnFor, matchSession, type MatchBook, type MatchIndex, type MatchResult } from './photo-match';
import type { PlaceItem } from './mutations';

/** Kontrol listesi için gereken alanlar (IndexedDB öğesinin alt kümesi). */
export type ReviewItem = {
  id: string;
  pos: number;
  status: 'bekliyor' | 'okunuyor' | 'okundu' | 'hata';
  read: KunyeRead | null;
  choice: { kind: 'kitap'; id: string } | { kind: 'atla' } | { kind: 'eklendi'; id: string } | null;
  isbnPick: string | null;
  savedBook: string | null;
};

export type Row<T extends ReviewItem = ReviewItem> =
  | { kind: 'okunuyor' | 'hata' | 'atla'; item: T }
  | { kind: 'kayitli'; item: T; bookId: string; added: boolean }
  | { kind: 'hazir'; item: T; bookId: string; isbn: string | null; auto: boolean; result: MatchResult | null }
  | { kind: 'aday' | 'yok' | 'okunamadi'; item: T; result: MatchResult };

export type RowKind = Row['kind'];

/** Seçilen kitaba yazılacak ISBN: kitapta ISBN yoksa; künyede tek ISBN ya da kullanıcının seçtiği. */
function isbnToWrite(item: ReviewItem, book: MatchBook | undefined): string | null {
  if (!book || book.isbn) return null;
  if (item.isbnPick && item.read?.isbns.includes(item.isbnPick)) return item.isbnPick;
  return isbnFor(item.read, book);
}

export function review<T extends ReviewItem>(items: T[], idx: MatchIndex, shelf: string): Row<T>[] {
  const fixed = new Map<number, string>();
  items.forEach((it, i) => {
    const id = it.savedBook ?? (it.choice && it.choice.kind !== 'atla' ? it.choice.id : null);
    if (id) fixed.set(i, id);
  });
  const reads = items.map((it) => (it.status === 'okundu' && it.choice?.kind !== 'atla' ? it.read : null));
  const results = matchSession(reads, idx, shelf, fixed);
  const used = new Set<string>();
  return items.map((item, i): Row<T> => {
    const res = results[i];
    if (item.savedBook) {
      used.add(item.savedBook);
      return { kind: 'kayitli', item, bookId: item.savedBook, added: item.choice?.kind === 'eklendi' };
    }
    if (item.choice?.kind === 'eklendi') {
      used.add(item.choice.id);
      return { kind: 'kayitli', item, bookId: item.choice.id, added: true };
    }
    if (item.choice?.kind === 'atla') return { kind: 'atla', item };
    if (item.status === 'bekliyor' || item.status === 'okunuyor') {
      if (item.choice?.kind === 'kitap') used.add(item.choice.id);
      return item.choice?.kind === 'kitap' ? { kind: 'hazir', item, bookId: item.choice.id, isbn: null, auto: false, result: null } : { kind: 'okunuyor', item };
    }
    if (item.status === 'hata' && item.choice?.kind !== 'kitap') return { kind: 'hata', item };

    const pick = item.choice?.kind === 'kitap' ? item.choice.id : res.kind === 'kesin' ? res.candidates[0]?.id : undefined;
    if (pick) {
      // Aynı kitap iki fotoğrafa verilmesin (elle seçimde olabilir): ikincisi karar bekler
      if (used.has(pick)) return { kind: 'aday', item, result: { ...res, kind: 'aday', notes: [...res.notes.filter((n) => n !== 'tekrar'), 'tekrar'] } };
      used.add(pick);
      const book = idx.byId.get(pick)?.b;
      const isbn = item.choice?.kind === 'kitap' ? isbnToWrite(item, book) : item.isbnPick && book && !book.isbn && item.read?.isbns.includes(item.isbnPick) ? item.isbnPick : res.isbn;
      return { kind: 'hazir', item, bookId: pick, isbn, auto: item.choice?.kind !== 'kitap', result: res };
    }
    if (res.kind === 'kesin') return { kind: 'aday', item, result: res };
    return { kind: res.kind, item, result: res };
  });
}

/** Kaydedilecekler: hazır olup henüz yazılmamış satırlar. */
export function toPlace(rows: Row[]): PlaceItem[] {
  return rows.flatMap((r) => (r.kind === 'hazir' ? [{ bookId: r.bookId, pos: r.item.pos, isbn: r.isbn }] : []));
}

export type ReviewCounts = Record<RowKind, number>;
export function countRows(rows: Row[]): ReviewCounts {
  const c: ReviewCounts = { okunuyor: 0, hata: 0, atla: 0, kayitli: 0, hazir: 0, aday: 0, yok: 0, okunamadi: 0 };
  for (const r of rows) c[r.kind]++;
  return c;
}
