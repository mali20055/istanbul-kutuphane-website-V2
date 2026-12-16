// Filtreler ve fasetler (SEARCH.md §7). Her seçeneğin sayısı: diğer fasetler uygulanmış, bu faset uygulanmamış küme.
import type { Book, SizeClass } from '@/lib/books/schema';
import { fold } from './fold';
import { collator } from './sort';
import { QUALITY_CHECKS, qualityMatch, type QualityKey } from '@/lib/quality/checks';

const QUALITY_LABELS = Object.fromEntries(QUALITY_CHECKS.map((c) => [c.key, c.label])) as Record<QualityKey, string>;

export const SMART = {
  'kapak-eksik': 'Kapak eksik',
  'raf-yok': 'Raf atanmamış',
  aciklamali: 'Açıklaması olan',
  'son-30': 'Son 30 günde eklenen',
  ...QUALITY_LABELS,
} as const;
export type SmartKey = keyof typeof SMART;
/** Bakım süzgeçleri: yalnız sahibe gösterilir (K-26). Veri kalitesi denetimleri de burada (Ö6). */
export const OWNER_SMART: SmartKey[] = ['kapak-eksik', 'raf-yok', ...QUALITY_CHECKS.map((c) => c.key)];

/** Dönem kısayolları (yıl aralığı). 1928: harf devrimi; öncesi eski harfli baskılar. 1400 altı veri hatasıdır. */
export const ERAS = [
  { key: 'eski', label: '1928 öncesi', min: 1400, max: 1927 },
  { key: '1928', label: '1928–1979', min: 1928, max: 1979 },
  { key: '1980', label: "1980'ler", min: 1980, max: 1989 },
  { key: '1990', label: "1990'lar", min: 1990, max: 1999 },
  { key: '2000', label: "2000'ler", min: 2000, max: 2009 },
  { key: '2010', label: "2010'lar", min: 2010, max: 2019 },
  { key: '2020', label: "2020'ler", min: 2020, max: 2029 },
] as const;

export const SIZE_LABEL: Record<SizeClass, string> = { cep: 'Cep (< 18 cm)', orta: 'Orta (18–24 cm)', buyuk: 'Büyük (24–30 cm)', album: 'Albüm (> 30 cm)' };

export type Filters = {
  authors: string[]; // katlanmış anahtar
  publishers: string[];
  yearMin: number | null;
  yearMax: number | null;
  sizes: SizeClass[];
  shelves: string[]; // raf kimliği
  tags: string[]; // katlanmış
  topics: string[]; // ham konu adı
  smart: SmartKey[];
};

export const EMPTY_FILTERS: Filters = { authors: [], publishers: [], yearMin: null, yearMax: null, sizes: [], shelves: [], tags: [], topics: [], smart: [] };

export type FacetName = 'authors' | 'publishers' | 'year' | 'sizes' | 'shelves' | 'tags' | 'topics' | 'smart';

export const keyOf = (s: string) => fold(s).replace(/\s+/g, ' ').trim();

export type FilterContext = { shelfIds: Set<string>; now: number };

function matches(b: Book, f: Filters, ctx: FilterContext, skip?: FacetName): boolean {
  if (skip !== 'authors' && f.authors.length && !b.authors.some((a) => f.authors.includes(keyOf(a)))) return false;
  if (skip !== 'publishers' && f.publishers.length && !f.publishers.includes(keyOf(b.publisher))) return false;
  if (skip !== 'year' && (f.yearMin != null || f.yearMax != null)) {
    if (b.year == null) return false;
    if (f.yearMin != null && b.year < f.yearMin) return false;
    if (f.yearMax != null && b.year > f.yearMax) return false;
  }
  if (skip !== 'sizes' && f.sizes.length && (!b.sizeClass || !f.sizes.includes(b.sizeClass))) return false;
  if (skip !== 'shelves' && f.shelves.length && !f.shelves.includes(b.location)) return false;
  if (skip !== 'tags' && f.tags.length && !b.tags.some((t) => f.tags.includes(keyOf(t)))) return false;
  // Konular daraltır: seçilen konuların hepsini taşıyan kitaplar kalır ("Bizans + Mimari").
  if (skip !== 'topics' && f.topics.length && !f.topics.every((t) => b.topics.includes(t))) return false;
  if (skip !== 'smart') {
    for (const s of f.smart) if (!smartMatch(b, s, ctx)) return false;
  }
  return true;
}

export function smartMatch(b: Book, s: SmartKey, ctx: FilterContext) {
  switch (s) {
    case 'kapak-eksik': return b.coverStatus === 'missing';
    case 'raf-yok': return !ctx.shelfIds.has(b.location);
    case 'aciklamali': return !!b.description;
    case 'son-30': return b.createdAt != null && ctx.now - b.createdAt <= 30 * 864e5;
    default: return qualityMatch(b, s, ctx);
  }
}

export function applyFilters(list: Book[], f: Filters, ctx: FilterContext): Book[] {
  return list.filter((b) => matches(b, f, ctx));
}

export function activeFilterCount(f: Filters) {
  return f.authors.length + f.publishers.length + (f.yearMin != null || f.yearMax != null ? 1 : 0) + f.sizes.length + f.shelves.length + f.tags.length + f.topics.length + f.smart.length;
}

export type FacetOption = { key: string; label: string; count: number };
export type Facets = {
  authors: FacetOption[];
  publishers: FacetOption[];
  sizes: FacetOption[];
  shelves: FacetOption[];
  tags: FacetOption[];
  topics: FacetOption[];
  smart: FacetOption[];
  decades: { decade: number; count: number }[];
  /** ERAS sırasıyla, yıl süzgeci uygulanmamış kümedeki sayılar. */
  eras: number[];
  yearRange: [number, number] | null;
};

function tally(list: Book[], keys: (b: Book) => { key: string; label: string }[]) {
  const counts = new Map<string, { label: string; count: number; labels: Map<string, number> }>();
  for (const b of list) {
    const seen = new Set<string>();
    for (const { key, label } of keys(b)) {
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const e = counts.get(key) ?? { label, count: 0, labels: new Map() };
      e.count++;
      e.labels.set(label, (e.labels.get(label) ?? 0) + 1);
      counts.set(key, e);
    }
  }
  return [...counts].map(([key, e]) => ({
    key,
    label: [...e.labels].sort((a, b) => b[1] - a[1])[0][0],
    count: e.count,
  }));
}

const byCount = (a: FacetOption, b: FacetOption) => b.count - a.count || collator.compare(a.label, b.label);

export function computeFacets(list: Book[], f: Filters, ctx: FilterContext, shelfLabel: (id: string) => string): Facets {
  const sub = (skip: FacetName) => list.filter((b) => matches(b, f, ctx, skip));
  const yearsBase = sub('year');
  const decades = new Map<number, number>();
  let min = Infinity;
  let max = -Infinity;
  const thisYear = new Date(ctx.now).getFullYear();
  for (const b of yearsBase) {
    if (b.year == null || b.year > thisYear + 1 || b.year < 1400) continue;
    const d = Math.floor(b.year / 10) * 10;
    decades.set(d, (decades.get(d) ?? 0) + 1);
    min = Math.min(min, b.year);
    max = Math.max(max, b.year);
  }
  const smartBase = sub('smart');
  const all = list.filter((b) => matches(b, f, ctx));
  const eras = ERAS.map((e) => yearsBase.filter((b) => b.year != null && b.year >= e.min && b.year <= e.max).length);
  return {
    authors: tally(sub('authors'), (b) => b.authors.map((a) => ({ key: keyOf(a), label: a }))).sort(byCount),
    publishers: tally(sub('publishers'), (b) => (b.publisher ? [{ key: keyOf(b.publisher), label: b.publisher }] : [])).sort(byCount),
    sizes: tally(sub('sizes'), (b) => (b.sizeClass ? [{ key: b.sizeClass, label: SIZE_LABEL[b.sizeClass] }] : [])).sort((a, b) =>
      Object.keys(SIZE_LABEL).indexOf(a.key) - Object.keys(SIZE_LABEL).indexOf(b.key),
    ),
    shelves: tally(sub('shelves'), (b) => (ctx.shelfIds.has(b.location) ? [{ key: b.location, label: shelfLabel(b.location) }] : [])).sort((a, b) =>
      collator.compare(a.label, b.label),
    ),
    tags: tally(sub('tags'), (b) => b.tags.map((t) => ({ key: keyOf(t), label: t }))).sort(byCount),
    // Konular VE ile birleştiği için sayılar mevcut sonuç kümesinden: "bunu da seçersen kaç kitap kalır".
    topics: tally(all, (b) => b.topics.map((t) => ({ key: t, label: t }))).sort(byCount),
    smart: (Object.keys(SMART) as SmartKey[]).map((k) => ({ key: k, label: SMART[k], count: smartBase.filter((b) => smartMatch(b, k, ctx)).length })),
    decades: [...decades].sort((a, b) => a[0] - b[0]).map(([decade, count]) => ({ decade, count })),
    eras,
    yearRange: Number.isFinite(min) ? [min, max] : null,
  };
}
