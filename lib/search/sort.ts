// Sıralama (SEARCH.md §6). Tarihsiz/yılsız kayıtlar her yönde sona.
import type { Book } from '@/lib/books/schema';

export const collator = new Intl.Collator('tr', { sensitivity: 'base', numeric: true });

export const SORTS = {
  ilgi: 'İlgi',
  'ad-artan': 'Ad A→Z',
  'ad-azalan': 'Ad Z→A',
  yazar: 'Yazar A→Z',
  'yil-azalan': 'Yıl (yeni→eski)',
  'yil-artan': 'Yıl (eski→yeni)',
  eklenme: 'Eklenme (yeni→eski)',
  sayfa: 'Sayfa sayısı',
  fiyat: 'Alış fiyatı',
  deger: 'Güncel değer',
} as const;
export type SortKey = keyof typeof SORTS;
/** Fiyat sıralamaları yalnız sahibe (ziyaretçi verisinde fiyat yok, K-26). */
export const OWNER_SORTS: SortKey[] = ['fiyat', 'deger'];

function nullsLast<T>(get: (b: Book) => T | null, cmp: (a: T, b: T) => number) {
  return (x: Book, y: Book) => {
    const a = get(x);
    const b = get(y);
    if (a == null && b == null) return collator.compare(x.title, y.title);
    if (a == null) return 1;
    if (b == null) return -1;
    return cmp(a, b) || collator.compare(x.title, y.title);
  };
}

export function sortBooks(list: Book[], key: SortKey, scores?: Map<string, number>): Book[] {
  const arr = [...list];
  switch (key) {
    case 'ilgi':
      if (scores?.size) return arr.sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || collator.compare(a.title, b.title));
      return arr.sort((a, b) => collator.compare(a.title, b.title));
    case 'ad-artan': return arr.sort((a, b) => collator.compare(a.title, b.title));
    case 'ad-azalan': return arr.sort((a, b) => collator.compare(b.title, a.title));
    case 'yazar': return arr.sort((a, b) => collator.compare(a.author, b.author) || collator.compare(a.title, b.title));
    case 'yil-azalan': return arr.sort(nullsLast((b) => b.year, (a, b) => b - a));
    case 'yil-artan': return arr.sort(nullsLast((b) => b.year, (a, b) => a - b));
    case 'eklenme': return arr.sort(nullsLast((b) => b.createdAt, (a, b) => b - a));
    case 'sayfa': return arr.sort(nullsLast((b) => b.pages, (a, b) => b - a));
    case 'fiyat': return arr.sort(nullsLast((b) => b.price, (a, b) => b - a));
    case 'deger': return arr.sort(nullsLast((b) => b.currentValue, (a, b) => b - a));
  }
}
