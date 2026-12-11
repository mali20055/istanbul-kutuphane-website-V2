'use client';
// Anlık arama (Bul penceresi ve ana sayfa): katalogla AYNI motor ve AYNI sıralama. Sınır yok:
// toplam sayı her zaman gerçek, gösterilen ilk N yalnızca önizleme (SEARCH.md §1 "hiçbir şey gizlenmez").
import { useDeferredValue, useMemo } from 'react';
import { booksStore } from '@/lib/books/store';
import { ensureIndexed, getEngine, useIndexVersion } from './index-store';
import { isEmptyQuery } from './queryParser';
import type { Book } from '@/lib/books/schema';

export type QuickResult = {
  query: string;
  hits: Book[];
  total: number;
  descriptionOnly: Book[];
  terms: string[];
  relaxed: boolean;
  empty: boolean;
};

export function quickSearch(q: string, limit: number): QuickResult {
  const engine = getEngine();
  ensureIndexed();
  const out = engine.search(q);
  const map = booksStore.map();
  const empty = isEmptyQuery(out.parsed);
  let ids = empty ? [] : out.ids;
  const y = out.parsed.year;
  if (y) {
    const pool = empty ? [...map.keys()] : ids;
    ids = pool.filter((id) => {
      const b = map.get(id);
      return b?.year != null && (y.min == null || b.year >= y.min) && (y.max == null || b.year <= y.max);
    });
  }
  const pick = (list: string[], n: number) => list.slice(0, n).map((id) => map.get(id)).filter((b): b is Book => !!b);
  return {
    query: q,
    hits: pick(ids, limit),
    total: ids.length,
    descriptionOnly: pick(out.descriptionOnly, 4),
    terms: out.highlightTerms,
    relaxed: out.relaxed,
    empty: empty && !y,
  };
}

export function useQuickSearch(q: string, limit = 8): QuickResult {
  const version = useIndexVersion();
  const deferred = useDeferredValue(q);
  return useMemo(() => {
    void version;
    return quickSearch(deferred, limit);
  }, [deferred, limit, version]);
}
