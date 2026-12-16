'use client';
// Plan gözlerini gerçek raflara bağlar (K-30): göz kodu = raf kodu (boşluk ve büyük/küçük harf yok sayılır).
// Kitap rafa atandıkça 3D'deki gözü dolar: her kitap kendi renginde, kalınlığı sayfa sayısından.
import { useMemo } from 'react';
import { useBooks, useShelves } from '@/lib/books/store';
import { spineColor } from '@/lib/books/color';
import type { Book } from '@/lib/books/schema';
import type { Shelf } from '@/lib/shelves/schema';
import { normCode } from './model';
import { spineWidth } from './spine';

export { spineWidth };

export type SpineInfo = { color: string; /** sırt kalınlığı, cm */ w: number; /** 3D'de yakından sırtta yazar (K-33) */ title?: string; author?: string };
export type CellFill = { count: number; books: SpineInfo[] };

export function usePlanFills() {
  const books = useBooks();
  const shelves = useShelves();
  return useMemo(() => {
    const shelfByCode = new Map<string, Shelf>();
    for (const s of shelves) {
      const c = normCode(s.code);
      if (!shelfByCode.has(c)) shelfByCode.set(c, s);
    }
    const byShelf = new Map<string, Book[]>();
    for (const b of books) {
      if (!b.location) continue;
      const list = byShelf.get(b.location);
      if (list) list.push(b);
      else byShelf.set(b.location, [b]);
    }
    const fills = new Map<string, CellFill>();
    const countByCode = new Map<string, number>();
    for (const [code, s] of shelfByCode) {
      const list = byShelf.get(s.id) ?? [];
      countByCode.set(code, list.length);
      if (!list.length) continue;
      // Sayımla sıralanmış kitaplar raftaki sırasıyla; diğerleri sonda.
      const sorted = [...list].sort((a, b) => (a.shelfPos ?? 1e9) - (b.shelfPos ?? 1e9));
      fills.set(code, { count: list.length, books: sorted.slice(0, 400).map((b) => ({ color: b.coverColor ?? spineColor(b.id), w: spineWidth(b), title: b.title, author: b.authors[0] ?? b.author })) });
    }
    return { fills, countByCode, shelfByCode };
  }, [books, shelves]);
}
