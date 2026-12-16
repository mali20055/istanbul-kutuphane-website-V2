// İstatistik hesapları (Ö3). Saf fonksiyonlar: kitaplar → sayılar. Uydurma yok: bilinmeyen değer sayılmaz,
// kaç kaydın dışarıda kaldığı her sonuçta ayrıca döner ki ekranda dürüstçe yazılabilsin.
import type { Book, SizeClass } from '@/lib/books/schema';
import type { Hall, Shelf } from '@/lib/shelves/schema';
import { keyOf, ERAS } from '@/lib/search/facets';
import { checkIsbn } from '@/lib/isbn';
import { MIN_YEAR } from '@/lib/quality/checks';
import { looseKey } from '@/lib/quality/names';
import { spineWidth, COVER_CM, CM_PER_PAGE } from '@/lib/plan/spine';
import { normCode, parsePlan, planCells } from '@/lib/plan/model';
import { semtsInTitle, type Semt } from './semtler';

export const yearOf = (ms: number) => new Date(ms).getFullYear();
/** Basım yılı geçerli mi: 1450 (matbaa) ile bu yıl arası. Ötesi veri hatasıdır, sayılmaz. */
export const validYear = (y: number | null, now: number): y is number => y != null && y >= MIN_YEAR && y <= yearOf(now);

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const inc = <K>(m: Map<K, number>, k: K, by = 1) => m.set(k, (m.get(k) ?? 0) + by);

// ---------------------------------------------------------------- Genel bakış

export type Overview = {
  total: number;
  pagesTotal: number;
  pagesKnown: number;
  pagesMedian: number | null;
  /** Bütün kitaplar yan yana: sayfası bilinenler sayfadan, bilinmeyenler ortanca kalınlıkla (cm). */
  shelfCm: number;
  /** Kalınlığı ortancadan tahmin edilen kitap. */
  shelfGuessed: number;
  authors: number;
  publishers: number;
  oldest: Book | null;
  newestYear: number | null;
  yearsKnown: number;
};

export function overview(books: readonly Book[], now: number): Overview {
  const pages: number[] = [];
  const authors = new Set<string>();
  const pubs = new Set<string>();
  let oldest: Book | null = null;
  let newestYear: number | null = null;
  let yearsKnown = 0;
  for (const b of books) {
    if (b.pages && b.pages > 0) pages.push(b.pages);
    for (const a of b.authors) if (!isCollective(a)) authors.add(keyOf(a));
    if (b.publisher) pubs.add(keyOf(b.publisher));
    if (validYear(b.year, now)) {
      yearsKnown++;
      if (!oldest || b.year < oldest.year!) oldest = b;
      if (newestYear == null || b.year > newestYear) newestYear = b.year;
    }
  }
  const pagesMedian = median(pages);
  const guessW = pagesMedian ? COVER_CM + pagesMedian * CM_PER_PAGE : 2.5;
  let shelfCm = 0;
  for (const b of books) shelfCm += b.pages && b.pages > 0 ? spineWidth(b) : guessW;
  return {
    total: books.length,
    pagesTotal: pages.reduce((s, p) => s + p, 0),
    pagesKnown: pages.length,
    pagesMedian,
    shelfCm,
    shelfGuessed: books.length - pages.length,
    authors: authors.size,
    publishers: pubs.size,
    oldest,
    newestYear,
    yearsKnown,
  };
}

// ---------------------------------------------------------------- Konular

export type CountRow = { key: string; label: string; count: number; share: number };

export type TopicStats = {
  rows: CountRow[];
  /** Konusu olmayan kitap. */
  none: number;
  withTopics: number;
  avgPerBook: number;
  /** Konu → birlikte görüldüğü konular (bu konunun kitaplarının payı olarak). */
  co: Map<string, CountRow[]>;
  /** Konu → on yıl → kitap. */
  decades: Map<string, Map<number, number>>;
};

export function topicStats(books: readonly Book[], now: number): TopicStats {
  const counts = new Map<string, number>();
  const pair = new Map<string, Map<string, number>>();
  const dec = new Map<string, Map<number, number>>();
  let none = 0;
  let sum = 0;
  for (const b of books) {
    const ts = [...new Set(b.topics)];
    if (!ts.length) {
      none++;
      continue;
    }
    sum += ts.length;
    const d = validYear(b.year, now) ? Math.floor(b.year / 10) * 10 : null;
    for (const t of ts) {
      inc(counts, t);
      if (d != null) {
        let m = dec.get(t);
        if (!m) dec.set(t, (m = new Map()));
        inc(m, d);
      }
      let p = pair.get(t);
      if (!p) pair.set(t, (p = new Map()));
      for (const u of ts) if (u !== t) inc(p, u);
    }
  }
  const total = books.length || 1;
  const rows = [...counts].map(([t, n]) => ({ key: t, label: t, count: n, share: n / total })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'tr'));
  const co = new Map<string, CountRow[]>();
  for (const [t, p] of pair) {
    const n = counts.get(t) ?? 1;
    co.set(t, [...p].map(([u, k]) => ({ key: u, label: u, count: k, share: k / n })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'tr')));
  }
  const withTopics = books.length - none;
  return { rows, none, withTopics, avgPerBook: withTopics ? sum / withTopics : 0, co, decades: dec };
}

// ---------------------------------------------------------------- Basım yılları

export type YearStats = {
  decades: { dec: number; n: number }[];
  years: { year: number; n: number }[];
  /** Yıllık görünümün başladığı yıl; öncesi `beforeYears` kitap. */
  yearsFrom: number;
  beforeYears: number;
  /** Yılı yok ya da geçersiz (1450 öncesi / gelecek). */
  unknown: number;
  /** Harf devriminden (1928) önce basılmış. */
  preReform: number;
  peak: { dec: number; n: number } | null;
};

export const YEARS_FROM = 1950;

export function yearStats(books: readonly Book[], now: number): YearStats {
  const byYear = new Map<number, number>();
  let unknown = 0;
  let preReform = 0;
  for (const b of books) {
    if (!validYear(b.year, now)) {
      unknown++;
      continue;
    }
    inc(byYear, b.year);
    if (b.year < 1928) preReform++;
  }
  const thisYear = yearOf(now);
  const decades: YearStats['decades'] = [];
  const years: YearStats['years'] = [];
  let beforeYears = 0;
  if (byYear.size) {
    const first = Math.min(...byYear.keys());
    const byDec = new Map<number, number>();
    for (const [y, n] of byYear) inc(byDec, Math.floor(y / 10) * 10, n);
    for (let d = Math.floor(first / 10) * 10; d <= Math.floor(thisYear / 10) * 10; d += 10) decades.push({ dec: d, n: byDec.get(d) ?? 0 });
    const from = Math.max(YEARS_FROM, first);
    for (let y = from; y <= thisYear; y++) years.push({ year: y, n: byYear.get(y) ?? 0 });
    for (const [y, n] of byYear) if (y < from) beforeYears += n;
  }
  const peak = decades.reduce<YearStats['peak']>((a, x) => (x.n && (!a || x.n > a.n) ? x : a), null);
  return { decades, years, yearsFrom: Math.max(YEARS_FROM, years[0]?.year ?? YEARS_FROM), beforeYears, unknown, preReform, peak };
}

// ---------------------------------------------------------------- Yazarlar ve yayınevleri

const COLLECTIVE = new Set(['kolektif', 'anonim', 'kolektif yazarlar', 'cesitli yazarlar', 'komisyon']);
/** "KOLLEKTİF", "Anonim" gibi tek bir kişiyi göstermeyen yazar adları. */
export const isCollective = (name: string) => COLLECTIVE.has(looseKey(name, 'author'));

export type NameRow = { key: string; name: string; count: number };
export type NameStats = {
  rows: NameRow[];
  distinct: number;
  /** Tek kitabıyla kitaplıkta olanlar. */
  singles: number;
  /** Adı olmayan kitap. */
  missing: number;
  /** Yazarlar: "Kollektif"/"Anonim" kitapları (sıralamaya alınmaz). */
  collective: number;
};

export function nameStats(books: readonly Book[], field: 'author' | 'publisher'): NameStats {
  const counts = new Map<string, number>();
  const forms = new Map<string, Map<string, number>>();
  let missing = 0;
  let collective = 0;
  const add = (raw: string) => {
    const k = keyOf(raw);
    if (!k) return;
    inc(counts, k);
    let f = forms.get(k);
    if (!f) forms.set(k, (f = new Map()));
    inc(f, raw);
  };
  for (const b of books) {
    if (field === 'publisher') {
      if (b.publisher) add(b.publisher);
      else missing++;
      continue;
    }
    if (!b.authors.length) {
      missing++;
      continue;
    }
    let coll = false;
    for (const a of new Set(b.authors)) {
      if (isCollective(a)) coll = true;
      else add(a);
    }
    if (coll) collective++;
  }
  const rows = [...counts].map(([key, count]) => {
    // En sık yazılış görünür ad olur.
    const name = [...forms.get(key)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))[0][0];
    return { key, name, count };
  });
  rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));
  return { rows, distinct: rows.length, singles: rows.filter((r) => r.count === 1).length, missing, collective };
}

// ---------------------------------------------------------------- Sayfa ve ebat

export const PAGE_BINS = [0, 100, 200, 300, 400, 500, 600, 700, 800, 1000] as const;

export type PageStats = {
  bins: { from: number; to: number | null; n: number }[];
  known: number;
  unknown: number;
  median: number | null;
  mean: number | null;
  thickest: Book | null;
  thinnest: Book | null;
};

export function pageStats(books: readonly Book[]): PageStats {
  const bins = PAGE_BINS.map((from, i) => ({ from, to: i + 1 < PAGE_BINS.length ? PAGE_BINS[i + 1] - 1 : null, n: 0 }));
  const xs: number[] = [];
  let thickest: Book | null = null;
  let thinnest: Book | null = null;
  for (const b of books) {
    const p = b.pages;
    if (!p || p <= 0) continue;
    xs.push(p);
    let i = bins.length - 1;
    while (i > 0 && p < bins[i].from) i--;
    bins[i].n++;
    if (!thickest || p > thickest.pages!) thickest = b;
    if (!thinnest || p < thinnest.pages!) thinnest = b;
  }
  return {
    bins,
    known: xs.length,
    unknown: books.length - xs.length,
    median: median(xs),
    mean: xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null,
    thickest,
    thinnest,
  };
}

export const SIZE_ORDER: SizeClass[] = ['cep', 'orta', 'buyuk', 'album'];

/** "13.5x21 cm", "13,5 X 21" → "13,5 × 21 cm". Çözülemeyen yazım null. */
export function normalizeSize(s: string): string | null {
  const m = s.replace(/\s+/g, '').toLocaleLowerCase('tr-TR').match(/^(\d{1,3}(?:[.,]\d)?)[x×*](\d{1,3}(?:[.,]\d)?)(?:cm)?$/);
  if (!m) return null;
  const n = (v: string) => v.replace('.', ',').replace(/,0$/, '');
  return `${n(m[1])} × ${n(m[2])} cm`;
}

export type SizeStats = {
  classes: { key: SizeClass; n: number }[];
  unknown: number;
  exact: { label: string; n: number }[];
};

export function sizeStats(books: readonly Book[]): SizeStats {
  const cls = new Map<SizeClass, number>();
  const exact = new Map<string, number>();
  let unknown = 0;
  for (const b of books) {
    if (b.sizeClass) inc(cls, b.sizeClass);
    else unknown++;
    const e = b.size ? normalizeSize(b.size) : null;
    if (e) inc(exact, e);
  }
  return {
    classes: SIZE_ORDER.map((key) => ({ key, n: cls.get(key) ?? 0 })),
    unknown,
    exact: [...exact].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, 'tr')),
  };
}

// ---------------------------------------------------------------- Semtler

export type SemtRow = { semt: Semt; count: number };

export function semtStats(books: readonly Book[]): { rows: SemtRow[]; books: number } {
  const counts = new Map<Semt, number>();
  let any = 0;
  for (const b of books) {
    const s = semtsInTitle(b.title);
    if (s.length) any++;
    for (const x of s) inc(counts, x);
  }
  const rows = [...counts].map(([semt, count]) => ({ semt, count })).sort((a, b) => b.count - a.count || a.semt.name.localeCompare(b.semt.name, 'tr'));
  return { rows, books: any };
}

// ---------------------------------------------------------------- Raflar

export type ShelfRow = {
  shelf: Shelf;
  hall: Hall | null;
  n: number;
  /** Kitapların tahmini toplam kalınlığı (cm). */
  usedCm: number;
  /** Plandaki gözün genişliği (cm); plan yoksa null. */
  widthCm: number | null;
  fill: number | null;
};

export type ShelfStats = {
  total: number;
  placed: number;
  shelves: number;
  /** Planla eşleşen (genişliği bilinen) raf. */
  measured: number;
  rows: ShelfRow[];
  halls: { hall: Hall; shelves: number; n: number }[];
};

export function shelfStats(books: readonly Book[], shelves: readonly Shelf[], halls: readonly Hall[]): ShelfStats {
  const hallById = new Map(halls.map((h) => [h.id, h]));
  // Göz genişlikleri planlardan (kod → cm). İki sıralı gözde her sıra aynı genişlikte.
  const widthByCode = new Map<string, number>();
  for (const h of halls) {
    const plan = parsePlan(h.plan);
    if (!plan) continue;
    for (const boxes of planCells(plan).values())
      for (const box of boxes) if (box.code && !box.void && !widthByCode.has(box.code)) widthByCode.set(box.code, Math.max(0, box.x1 - box.x0));
  }
  const byShelf = new Map<string, Book[]>();
  for (const b of books) {
    if (!b.location) continue;
    const l = byShelf.get(b.location);
    if (l) l.push(b);
    else byShelf.set(b.location, [b]);
  }
  let placed = 0;
  const rows: ShelfRow[] = shelves.map((s) => {
    const list = byShelf.get(s.id) ?? [];
    placed += list.length;
    const usedCm = list.reduce((acc, b) => acc + spineWidth(b), 0);
    const w = widthByCode.get(normCode(s.code)) ?? null;
    return { shelf: s, hall: hallById.get(s.hallId) ?? null, n: list.length, usedCm, widthCm: w && w > 0 ? w : null, fill: w && w > 0 ? usedCm / w : null };
  });
  const hallRows = halls.map((hall) => {
    const mine = rows.filter((r) => r.shelf.hallId === hall.id);
    return { hall, shelves: mine.length, n: mine.reduce((s, r) => s + r.n, 0) };
  });
  return { total: books.length, placed, shelves: shelves.length, measured: rows.filter((r) => r.widthCm != null).length, rows, halls: hallRows };
}

// ---------------------------------------------------------------- Kayıtların durumu

export type CoverageKey = 'kapak' | 'aciklama' | 'konu' | 'yil' | 'sayfa' | 'ebat' | 'isbn' | 'raf' | 'fiyat';
export type CoverageRow = { key: CoverageKey; label: string; have: number; total: number };

export function coverage(books: readonly Book[], shelfIds: Set<string>, now: number, withPrice: boolean): CoverageRow[] {
  const n = books.length;
  const count = (f: (b: Book) => boolean) => books.reduce((s, b) => s + (f(b) ? 1 : 0), 0);
  const rows: CoverageRow[] = [
    { key: 'kapak', label: 'Kapak', have: count((b) => b.coverStatus !== 'missing'), total: n },
    { key: 'aciklama', label: 'Açıklama', have: count((b) => !!b.description), total: n },
    { key: 'konu', label: 'Konu', have: count((b) => b.topics.length > 0), total: n },
    { key: 'yil', label: 'Basım yılı', have: count((b) => validYear(b.year, now)), total: n },
    { key: 'sayfa', label: 'Sayfa sayısı', have: count((b) => !!b.pages && b.pages > 0), total: n },
    { key: 'ebat', label: 'Ebat', have: count((b) => b.sizeClass != null), total: n },
    { key: 'isbn', label: 'ISBN', have: count((b) => !!b.isbn && checkIsbn(b.isbn).ok), total: n },
    { key: 'raf', label: 'Raf', have: count((b) => shelfIds.has(b.location)), total: n },
  ];
  if (withPrice) rows.push({ key: 'fiyat', label: 'Alış fiyatı', have: count((b) => b.price != null && b.price > 0), total: n });
  return rows;
}

// ---------------------------------------------------------------- Ekleniş

export type Additions = {
  months: { key: string; year: number; month: number; n: number }[];
  dated: number;
  undated: number;
  last30: number;
};

export function additions(books: readonly Book[], now: number): Additions {
  const byMonth = new Map<string, number>();
  let dated = 0;
  let last30 = 0;
  let first: Date | null = null;
  for (const b of books) {
    if (b.createdAt == null || b.createdAt > now) continue;
    dated++;
    if (now - b.createdAt <= 30 * 864e5) last30++;
    const d = new Date(b.createdAt);
    if (!first || d < first) first = d;
    inc(byMonth, `${d.getFullYear()}-${d.getMonth()}`);
  }
  const months: Additions['months'] = [];
  if (first) {
    const end = new Date(now);
    const last = end.getFullYear() * 12 + end.getMonth();
    for (let i = first.getFullYear() * 12 + first.getMonth(); i <= last; i++) {
      const year = Math.floor(i / 12);
      const month = i % 12;
      const key = `${year}-${month}`;
      months.push({ key, year, month, n: byMonth.get(key) ?? 0 });
    }
  }
  return { months, dated, undated: books.length - dated, last30 };
}

// ---------------------------------------------------------------- Değer (yalnız sahip)

export const VALUE_BINS = [0, 100, 250, 500, 1000, 2500, 5000] as const;

export type ValueStats = {
  /** Alış fiyatı > 0 olan. */
  priced: number;
  /** Güncel değeri > 0 olan. */
  valued: number;
  /** İkisi de olan: fark yalnız bunlarda hesaplanır. */
  both: number;
  buyTotal: number;
  valueTotal: number;
  /** `both` kitaplarda güncel − alış. */
  gain: number;
  gainBase: number;
  valueMedian: number | null;
  top: Book[];
  gainers: { book: Book; gain: number }[];
  bins: { from: number; to: number | null; n: number }[];
  eras: { key: string; label: string; n: number; avgBuy: number | null; avgValue: number | null }[];
};

const pos = (v: number | null): v is number => v != null && Number.isFinite(v) && v > 0;

export function valueStats(books: readonly Book[], now: number): ValueStats {
  let priced = 0;
  let valued = 0;
  let both = 0;
  let buyTotal = 0;
  let valueTotal = 0;
  let gain = 0;
  let gainBase = 0;
  const values: number[] = [];
  const bins = VALUE_BINS.map((from, i) => ({ from, to: i + 1 < VALUE_BINS.length ? VALUE_BINS[i + 1] - 1 : null, n: 0 }));
  const era = ERAS.map((e) => ({ key: e.key, label: e.label, min: e.min, max: e.max, n: 0, buy: 0, nb: 0, val: 0, nv: 0 }));
  const gainers: { book: Book; gain: number }[] = [];
  for (const b of books) {
    const p = pos(b.price) ? b.price : null;
    const v = pos(b.currentValue) ? b.currentValue : null;
    if (p != null) {
      priced++;
      buyTotal += p;
    }
    if (v != null) {
      valued++;
      valueTotal += v;
      values.push(v);
      let i = bins.length - 1;
      while (i > 0 && v < bins[i].from) i--;
      bins[i].n++;
    }
    if (p != null && v != null) {
      both++;
      gain += v - p;
      gainBase += p;
      if (v > p) gainers.push({ book: b, gain: v - p });
    }
    if (validYear(b.year, now)) {
      const e = era.find((x) => b.year! >= x.min && b.year! <= x.max);
      if (e) {
        e.n++;
        if (p != null) {
          e.buy += p;
          e.nb++;
        }
        if (v != null) {
          e.val += v;
          e.nv++;
        }
      }
    }
  }
  const top = books.filter((b) => pos(b.currentValue)).sort((a, b) => b.currentValue! - a.currentValue!).slice(0, 10);
  gainers.sort((a, b) => b.gain - a.gain);
  return {
    priced,
    valued,
    both,
    buyTotal,
    valueTotal,
    gain,
    gainBase,
    valueMedian: median(values),
    top,
    gainers: gainers.slice(0, 10),
    bins,
    eras: era.map((e) => ({ key: e.key, label: e.label, n: e.n, avgBuy: e.nb ? e.buy / e.nb : null, avgValue: e.nv ? e.val / e.nv : null })),
  };
}
