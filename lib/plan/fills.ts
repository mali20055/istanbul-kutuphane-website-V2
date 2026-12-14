'use client';
// Plan gözlerini gerçek raflara bağlar (K-30): göz kodu = raf kodu (boşluk ve büyük/küçük harf yok sayılır).
import { useMemo } from 'react';
import { useBooks, useShelves } from '@/lib/books/store';
import { spineColor } from '@/lib/books/color';
import type { Shelf } from '@/lib/shelves/schema';
import { normCode } from './model';

export type CellFill = { count: number; colors: string[] };

export function usePlanFills() {
  const books = useBooks();
  const shelves = useShelves();
  return useMemo(() => {
    const shelfByCode = new Map<string, Shelf>();
    for (const s of shelves) {
      const c = normCode(s.code);
      if (!shelfByCode.has(c)) shelfByCode.set(c, s);
    }
    const byShelf = new Map<string, string[]>();
    for (const b of books) {
      if (!b.location) continue;
      const list = byShelf.get(b.location) ?? [];
      if (list.length < 200) list.push(b.coverColor ?? spineColor(b.id));
      byShelf.set(b.location, list);
    }
    const counts = new Map<string, number>();
    for (const b of books) if (b.location) counts.set(b.location, (counts.get(b.location) ?? 0) + 1);
    const fills = new Map<string, CellFill>();
    const countByCode = new Map<string, number>();
    for (const [code, s] of shelfByCode) {
      const n = counts.get(s.id) ?? 0;
      countByCode.set(code, n);
      if (n) fills.set(code, { count: n, colors: byShelf.get(s.id) ?? [] });
    }
    return { fills, countByCode, shelfByCode };
  }, [books, shelves]);
}
