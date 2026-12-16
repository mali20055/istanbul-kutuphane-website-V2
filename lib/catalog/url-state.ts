'use client';
// Katalog durumu URL'de (PRODUCT.md §4, ARCHITECTURE.md §8): sorgu, filtreler, sıralama, görünüm.
import { parseAsArrayOf, parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { SORTS, type SortKey } from '@/lib/search/sort';
import { SMART, type Filters, type SmartKey } from '@/lib/search/facets';
import type { SizeClass } from '@/lib/books/schema';

const SORT_KEYS = Object.keys(SORTS) as SortKey[];
const SMART_KEYS = Object.keys(SMART) as SmartKey[];
const SIZE_KEYS = ['cep', 'orta', 'buyuk', 'album'] as const satisfies readonly SizeClass[];
export const VIEWS = ['izgara', 'liste', 'raf'] as const;
export type View = (typeof VIEWS)[number];

const list = parseAsArrayOf(parseAsString, ',').withDefault([]);

export const catalogParsers = {
  q: parseAsString.withDefault('').withOptions({ history: 'replace' }),
  yazar: list,
  yayinevi: list,
  // Yıl kutusuna yazılan her rakam tarayıcı geçmişine ayrı kayıt eklemesin (geri tuşu "1", "19", "198"… dolaşmasın)
  yilmin: parseAsInteger.withOptions({ history: 'replace' }),
  yilmax: parseAsInteger.withOptions({ history: 'replace' }),
  ebat: parseAsArrayOf(parseAsStringLiteral(SIZE_KEYS), ',').withDefault([]),
  raf: list,
  etiket: list,
  konu: parseAsArrayOf(parseAsString, '|').withDefault([]),
  akilli: parseAsArrayOf(parseAsStringLiteral(SMART_KEYS), ',').withDefault([]),
  koleksiyon: parseAsString,
  sira: parseAsStringLiteral(SORT_KEYS),
  gorunum: parseAsStringLiteral(VIEWS),
};

export function useCatalogUrl() {
  const [s, set] = useQueryStates(catalogParsers, { history: 'push', scroll: false });
  const filters: Filters = {
    authors: s.yazar,
    publishers: s.yayinevi,
    yearMin: s.yilmin,
    yearMax: s.yilmax,
    sizes: s.ebat,
    shelves: s.raf,
    tags: s.etiket,
    topics: s.konu,
    smart: s.akilli,
  };
  const setFilters = (f: Partial<Filters>) =>
    set({
      ...(f.authors !== undefined && { yazar: f.authors.length ? f.authors : null }),
      ...(f.publishers !== undefined && { yayinevi: f.publishers.length ? f.publishers : null }),
      ...(f.yearMin !== undefined && { yilmin: f.yearMin }),
      ...(f.yearMax !== undefined && { yilmax: f.yearMax }),
      ...(f.sizes !== undefined && { ebat: f.sizes.length ? f.sizes : null }),
      ...(f.shelves !== undefined && { raf: f.shelves.length ? f.shelves : null }),
      ...(f.tags !== undefined && { etiket: f.tags.length ? f.tags : null }),
      ...(f.topics !== undefined && { konu: f.topics.length ? f.topics : null }),
      ...(f.smart !== undefined && { akilli: f.smart.length ? f.smart : null }),
    });
  const clearFilters = () =>
    set({ yazar: null, yayinevi: null, yilmin: null, yilmax: null, ebat: null, raf: null, etiket: null, konu: null, akilli: null });
  return { state: s, set, filters, setFilters, clearFilters };
}

/** Başka sayfalardan kataloğa bağlantı üretir. */
export function catalogHref(p: { koleksiyon?: string; q?: string; yazar?: string; yayinevi?: string; raf?: string; akilli?: SmartKey; etiket?: string; konu?: string; ebat?: SizeClass; yilmin?: number; yilmax?: number; sira?: SortKey }) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v != null && v !== '') u.set(k, String(v));
  const s = u.toString();
  return s ? `/katalog?${s}` : '/katalog';
}
