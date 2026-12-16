// Aranan kitaplar (Ö2): almak istenen kitapların listesi. Yalnız sahip okur ve yazar (firestore.rules `wishlist`).
// Belge: { title, author, publisher, year, isbn, note, createdAt, updatedAt }. Saf; testli (tests/unit/wishlist.test.ts).
import { cleanText, splitAuthors, toMillis } from '@/lib/books/schema';
import { normalizeIsbn } from '@/lib/books/mutations-shared';

export type Wish = {
  id: string;
  title: string;
  author: string;
  authors: string[];
  publisher: string;
  year: number | null;
  /** 13 haneli tiresiz ISBN (geçerliyse); boş olabilir. */
  isbn: string;
  note: string;
  createdAt: number | null;
  updatedAt: number | null;
};

export type WishInput = Pick<Wish, 'title' | 'author' | 'publisher' | 'year' | 'isbn' | 'note'>;

export const EMPTY_WISH: WishInput = { title: '', author: '', publisher: '', year: null, isbn: '', note: '' };

const str = (v: unknown, max = 500) => (typeof v === 'string' ? cleanText(v).slice(0, max) : typeof v === 'number' ? String(v) : '');

function yearOf(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.trim()) : NaN;
  return Number.isInteger(n) && n >= 1000 && n <= 2100 ? n : null;
}

export function toWish(id: string, data: Record<string, unknown> | undefined): Wish {
  const d = data ?? {};
  const author = str(d.author);
  return {
    id,
    title: str(d.title) || '(adsız)',
    author,
    authors: splitAuthors(author),
    publisher: str(d.publisher),
    year: yearOf(d.year),
    isbn: normalizeIsbn(str(d.isbn, 40)),
    note: typeof d.note === 'string' ? d.note.trim().slice(0, 1000) : '',
    createdAt: toMillis(d.createdAt),
    updatedAt: toMillis(d.updatedAt),
  };
}

/** Formdan gelen değerleri temizler (yazmadan önce). */
export function cleanWish(input: WishInput): WishInput {
  return {
    title: cleanText(input.title).slice(0, 500),
    author: cleanText(input.author).slice(0, 500),
    publisher: cleanText(input.publisher).slice(0, 300),
    year: input.year,
    isbn: normalizeIsbn(input.isbn),
    note: input.note.trim().slice(0, 1000),
  };
}

/** En yeni eklenen başta. */
export const byNewest = (a: Wish, b: Wish) => (b.createdAt ?? Number.MAX_SAFE_INTEGER) - (a.createdAt ?? Number.MAX_SAFE_INTEGER);
