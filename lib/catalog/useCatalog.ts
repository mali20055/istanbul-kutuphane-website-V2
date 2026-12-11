'use client';
// Katalog hattı: arama → yıl öneki → filtreler → fasetler → sıralama (SEARCH.md §6–7).
import { useDeferredValue, useMemo, useState } from 'react';
import { booksStore, shelvesStore, useShelvesMap } from '@/lib/books/store';
import { getEngine, useIndexVersion } from '@/lib/search/index-store';
import { applyFilters, computeFacets, type FilterContext, type Filters } from '@/lib/search/facets';
import { sortBooks, type SortKey } from '@/lib/search/sort';
import { isEmptyQuery } from '@/lib/search/queryParser';
import type { Book } from '@/lib/books/schema';

export function useFilterContext(): FilterContext {
  const shelves = useShelvesMap();
  // "son 30 gün" için gün başına sabit an (her çizimde değişmesin)
  const [now] = useState(() => (Math.floor(Date.now() / 864e5) + 1) * 864e5);
  return useMemo(() => ({ shelfIds: new Set(shelves.keys()), now }), [shelves, now]);
}

export function useCatalog(q: string, filters: Filters, sortParam: SortKey | null) {
  const version = useIndexVersion();
  const books = booksStore.useList();
  const map = booksStore.useMap();
  const shelves = useShelvesMap();
  const ctx = useFilterContext();

  const search = useMemo(() => {
    void version;
    const engine = getEngine();
    const out = engine.search(q);
    const empty = isEmptyQuery(out.parsed);
    let base: Book[] = empty ? books : out.ids.map((id) => map.get(id)).filter((b): b is Book => !!b);
    const y = out.parsed.year;
    if (y) base = base.filter((b) => b.year != null && (y.min == null || b.year >= y.min) && (y.max == null || b.year <= y.max));
    const descOnly = out.descriptionOnly.map((id) => map.get(id)).filter((b): b is Book => !!b);
    return { out, base, empty: empty && !y, descOnly };
  }, [q, books, map, version]);

  const filtered = useMemo(() => applyFilters(search.base, filters, ctx), [search.base, filters, ctx]);
  const sort: SortKey = sortParam ?? (search.empty ? 'ad-artan' : 'ilgi');
  const sorted = useMemo(() => sortBooks(filtered, sort, search.out.scores), [filtered, sort, search.out.scores]);

  // Fasetler ağır değil ama yazı sırasında ertelenir: sonuç listesi önce gelir.
  const deferredBase = useDeferredValue(search.base);
  const deferredFilters = useDeferredValue(filters);
  const facets = useMemo(
    () => computeFacets(deferredBase, deferredFilters, ctx, (id) => shelvesStore.get(id)?.code ?? id),
    [deferredBase, deferredFilters, ctx],
  );

  const descOnly = useMemo(() => applyFilters(search.descOnly, filters, ctx), [search.descOnly, filters, ctx]);

  return {
    books: sorted,
    total: books.length,
    sort,
    relaxed: search.out.relaxed,
    highlightTerms: search.out.highlightTerms,
    searching: !search.empty,
    descriptionOnly: descOnly,
    facets,
    shelves,
  };
}
