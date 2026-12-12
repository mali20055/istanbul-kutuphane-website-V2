'use client';
// Katalog hattı: arama → yıl öneki → filtreler → fasetler → sıralama (SEARCH.md §6–7).
import { useDeferredValue, useMemo, useState } from 'react';
import { booksStore, shelvesStore, useShelvesMap } from '@/lib/books/store';
import { getEngine, useIndexVersion } from '@/lib/search/index-store';
import { applyFilters, computeFacets, type FilterContext, type Filters } from '@/lib/search/facets';
import { sortBooks, type SortKey } from '@/lib/search/sort';
import { isEmptyQuery } from '@/lib/search/queryParser';
import type { Book } from '@/lib/books/schema';
import { DEFAULT_COLLECTION } from '@/lib/books/collections';

export function useFilterContext(): FilterContext {
  const shelves = useShelvesMap();
  // "son 30 gün" için gün başına sabit an (her çizimde değişmesin)
  const [now] = useState(() => (Math.floor(Date.now() / 864e5) + 1) * 864e5);
  return useMemo(() => ({ shelfIds: new Set(shelves.keys()), now }), [shelves, now]);
}

/** 'tumu' = bütün koleksiyonlar. */
export const ALL_COLLECTIONS = 'tumu';

export function useCatalog(q: string, filters: Filters, sortParam: SortKey | null, collection: string = DEFAULT_COLLECTION) {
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

  // Koleksiyonlar karışmaz (K-28): arama hepsinde yapılır, gösterilen tek koleksiyondur.
  // Sayılar sekmelerde ve "diğer koleksiyonlarda da var" ipucunda kullanılır.
  const coll = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of search.base) counts.set(b.collection, (counts.get(b.collection) ?? 0) + 1);
    const all = collection === ALL_COLLECTIONS;
    const base = all ? search.base : search.base.filter((b) => b.collection === collection);
    return { counts, base, outside: all ? 0 : search.base.length - base.length };
  }, [search.base, collection]);
  const totals = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of books) counts.set(b.collection, (counts.get(b.collection) ?? 0) + 1);
    return counts;
  }, [books]);

  const filtered = useMemo(() => applyFilters(coll.base, filters, ctx), [coll.base, filters, ctx]);
  const sort: SortKey = sortParam ?? (search.empty ? 'ad-artan' : 'ilgi');
  const sorted = useMemo(() => sortBooks(filtered, sort, search.out.scores), [filtered, sort, search.out.scores]);

  // Fasetler ağır değil ama yazı sırasında ertelenir: sonuç listesi önce gelir.
  const deferredBase = useDeferredValue(coll.base);
  const deferredFilters = useDeferredValue(filters);
  const facets = useMemo(
    () => computeFacets(deferredBase, deferredFilters, ctx, (id) => shelvesStore.get(id)?.code ?? id),
    [deferredBase, deferredFilters, ctx],
  );

  const descOnly = useMemo(
    () => applyFilters(collection === ALL_COLLECTIONS ? search.descOnly : search.descOnly.filter((b) => b.collection === collection), filters, ctx),
    [search.descOnly, filters, ctx, collection],
  );

  return {
    books: sorted,
    total: collection === ALL_COLLECTIONS ? books.length : (totals.get(collection) ?? 0),
    /** Arama/yıl öneki sonrası, filtreler öncesi koleksiyon başına sayılar. */
    collectionCounts: coll.counts,
    /** Bütün kitaplıkta koleksiyon başına kitap sayısı. */
    collectionTotals: totals,
    /** Seçili koleksiyonun dışında aramaya uyan kitap sayısı. */
    outside: coll.outside,
    allBooks: books.length,
    sort,
    relaxed: search.out.relaxed,
    highlightTerms: search.out.highlightTerms,
    searching: !search.empty,
    descriptionOnly: descOnly,
    facets,
    shelves,
  };
}
