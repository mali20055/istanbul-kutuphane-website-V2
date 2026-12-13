// ISBN → kitap bilgisi (K-29). Ücretsiz, anahtarsız kaynaklar; hem tarayıcıda hem sunucuda çalışır.
// Her kaynak yalnız kendi ayrıştırıcısını bilir; birleştirme `merge.ts`'te. Ayrıştırıcılar saf fonksiyondur (birim testli).
import { isbnKey } from '@/lib/isbn';

export type SourceKey = 'google' | 'openlibrary' | 'crossref' | 'archive';

export const SOURCE_LABEL: Record<SourceKey, string> = {
  google: 'Google Books',
  openlibrary: 'Open Library',
  crossref: 'Crossref',
  archive: 'Internet Archive',
};

/** Bir kaynağın bulduğu tek baskı. Boş alanlar '' / null / []. */
export type IsbnCandidate = {
  /** Kaynak içi kimlik (Google cilt kimliği, OL anahtarı…): tekrarları ayıklamak için. */
  ref: string;
  sources: SourceKey[];
  title: string;
  subtitle: string;
  authors: string[];
  publisher: string;
  year: number | null;
  pages: number | null;
  /** "13,5x21 cm" biçiminde (koleksiyondaki yazımla aynı). */
  size: string;
  description: string;
  language: string;
  /** Kapak: büyük (forma alınacak) ve küçük (listede gösterilecek). */
  coverUrl: string | null;
  thumbUrl: string | null;
  link: string | null;
};

const MAX_YEAR = new Date().getFullYear() + 1;

const str = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : str(v) ? [str(v)] : []);

export function yearOf(v: unknown): number | null {
  const m = typeof v === 'string' ? v.match(/\b(1[4-9]\d\d|20\d\d)\b/) : typeof v === 'number' ? [String(v), String(v)] : null;
  const y = m ? Number(m[1]) : null;
  return y && y >= 1400 && y <= MAX_YEAR ? y : null;
}

const pagesOf = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.match(/\d+/)?.[0]) : NaN;
  return Number.isInteger(n) && n > 0 && n <= 10000 ? n : null;
};

/** HTML açıklamayı düz metne çevirir (Google ayrıntı uç noktası <p>, <br>, <b> döndürür). */
export function plainText(html: unknown): string {
  const s = typeof html === 'string' ? html : html && typeof html === 'object' && 'value' in html ? String((html as { value: unknown }).value) : '';
  return s
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*p\s*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const num = (n: number) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(Math.round(n * 2) / 2);

/** İki ölçüyü (cm) koleksiyon yazımına çevirir: küçük x büyük, yarım santime yuvarlanmış. */
export function formatSize(a: number, b: number): string {
  if (!(a > 3 && b > 3 && a < 100 && b < 100)) return '';
  const [w, h] = a <= b ? [a, b] : [b, a];
  return `${num(w)}x${num(h)} cm`;
}

/** "21 x 13.5 x 2 centimeters", "8.5 x 5.5 inches", "24 cm" gibi yazımları çözer. */
export function parseDimensions(s: unknown): string {
  const t = str(s).toLowerCase();
  if (!t) return '';
  const nums = [...t.matchAll(/(\d+(?:[.,]\d+)?)/g)].map((m) => Number(m[1].replace(',', '.')));
  if (nums.length < 2) return '';
  const k = /inch|\bin\b|"/.test(t) ? 2.54 : /\bmm\b|millimet/.test(t) ? 0.1 : 1;
  return formatSize(nums[0] * k, nums[1] * k);
}

/** http → https, Google'ın kıvrık sayfa efekti kaldırılır. */
export function cleanCoverUrl(u: unknown): string | null {
  const s = str(u);
  if (!/^https?:\/\//.test(s)) return null;
  return s.replace(/^http:/, 'https:').replace(/&edge=curl/g, '');
}

// ---------------------------------------------------------------- Google Books

type GVolume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    industryIdentifiers?: { type?: string; identifier?: string }[];
    pageCount?: number;
    printedPageCount?: number;
    dimensions?: { height?: string; width?: string; thickness?: string };
    imageLinks?: Record<string, string>;
    language?: string;
    infoLink?: string;
    canonicalVolumeLink?: string;
  };
};

export function parseGoogleVolume(v: GVolume, isbn: string): IsbnCandidate | null {
  const i = v.volumeInfo;
  if (!i?.title || !v.id) return null;
  const ids = (i.industryIdentifiers ?? []).map((x) => isbnKey(x.identifier ?? ''));
  // Serbest aramadan gelenlerde ISBN birebir tutmalı; tutmayan başka bir kitaptır.
  if (!ids.includes(isbn)) return null;
  const img = i.imageLinks ?? {};
  const big = img.extraLarge ?? img.large ?? img.medium ?? img.small ?? img.thumbnail ?? null;
  const h = parseFloat(i.dimensions?.height ?? '');
  const w = parseFloat(i.dimensions?.width ?? '');
  return {
    ref: `google:${v.id}`,
    sources: ['google'],
    title: str(i.title),
    subtitle: str(i.subtitle),
    authors: strs(i.authors),
    publisher: str(i.publisher),
    year: yearOf(i.publishedDate),
    pages: pagesOf(i.printedPageCount) ?? pagesOf(i.pageCount),
    size: h && w ? formatSize(w, h) : '',
    description: plainText(i.description),
    language: str(i.language),
    coverUrl: cleanCoverUrl(big),
    thumbUrl: cleanCoverUrl(img.thumbnail ?? img.smallThumbnail ?? big),
    link: cleanCoverUrl(i.canonicalVolumeLink ?? i.infoLink),
  };
}

export function parseGoogleList(d: unknown, isbn: string): IsbnCandidate[] {
  const items = (d as { items?: GVolume[] } | null)?.items ?? [];
  return items.map((v) => parseGoogleVolume(v, isbn)).filter((c): c is IsbnCandidate => !!c);
}

// ---------------------------------------------------------------- Open Library

type OlData = {
  title?: string;
  subtitle?: string;
  authors?: { name?: string }[];
  publishers?: { name?: string }[];
  publish_date?: string;
  number_of_pages?: number;
  cover?: { small?: string; medium?: string; large?: string };
  url?: string;
};
type OlDetails = {
  details?: {
    title?: string;
    subtitle?: string;
    authors?: { name?: string }[];
    by_statement?: string;
    publishers?: string[];
    publish_date?: string;
    number_of_pages?: number;
    pagination?: string;
    physical_dimensions?: string;
    description?: string | { value?: string };
    covers?: number[];
    languages?: { key?: string }[];
    key?: string;
  };
  info_url?: string;
};

/** OL iki uç nokta: `jscmd=data` (çözülmüş yazar adları, kapak) + `jscmd=details` (ölçü, açıklama). */
export function parseOpenLibrary(data: unknown, details: unknown, isbn: string): IsbnCandidate | null {
  const k = `ISBN:${isbn}`;
  const a = ((data as Record<string, OlData> | null) ?? {})[k];
  const b = ((details as Record<string, OlDetails> | null) ?? {})[k]?.details;
  const title = str(a?.title) || str(b?.title);
  if (!title) return null;
  const authors = strs((a?.authors ?? []).map((x) => x.name));
  const coverId = b?.covers?.find((c) => c > 0);
  const big = cleanCoverUrl(a?.cover?.large) ?? (coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null);
  const lang = b?.languages?.[0]?.key?.split('/').pop() ?? '';
  return {
    ref: `openlibrary:${b?.key ?? isbn}`,
    sources: ['openlibrary'],
    title,
    subtitle: str(a?.subtitle) || str(b?.subtitle),
    authors: authors.length ? authors : strs((b?.authors ?? []).map((x) => x.name)),
    publisher: str(a?.publishers?.[0]?.name) || str(b?.publishers?.[0]),
    year: yearOf(a?.publish_date) ?? yearOf(b?.publish_date),
    pages: pagesOf(a?.number_of_pages) ?? pagesOf(b?.number_of_pages) ?? pagesOf(b?.pagination),
    size: parseDimensions(b?.physical_dimensions),
    description: plainText(b?.description),
    language: { tur: 'tr', eng: 'en', fre: 'fr', ger: 'de' }[lang] ?? lang,
    coverUrl: big,
    thumbUrl: cleanCoverUrl(a?.cover?.medium) ?? (coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : big),
    link: cleanCoverUrl(a?.url),
  };
}

// ---------------------------------------------------------------- Crossref

type CrItem = {
  DOI?: string;
  type?: string;
  title?: string[];
  subtitle?: string[];
  author?: { given?: string; family?: string; name?: string }[];
  editor?: { given?: string; family?: string; name?: string }[];
  publisher?: string;
  issued?: { 'date-parts'?: (number | null)[][] };
  ISBN?: string[];
  URL?: string;
};

const BOOK_TYPES = new Set(['book', 'monograph', 'edited-book', 'reference-book', 'book-set']);

export function parseCrossref(d: unknown, isbn: string): IsbnCandidate[] {
  const items = (d as { message?: { items?: CrItem[] } } | null)?.message?.items ?? [];
  return items
    .filter((x) => BOOK_TYPES.has(x.type ?? '') && (x.ISBN ?? []).some((i) => isbnKey(i) === isbn))
    .map((x): IsbnCandidate | null => {
      const title = str(x.title?.[0]);
      if (!title) return null;
      const people = (x.author?.length ? x.author : x.editor) ?? [];
      return {
        ref: `crossref:${x.DOI ?? title}`,
        sources: ['crossref'],
        title,
        subtitle: str(x.subtitle?.[0]),
        authors: strs(people.map((p) => p.name ?? [p.given, p.family].filter(Boolean).join(' '))),
        publisher: str(x.publisher),
        year: yearOf(x.issued?.['date-parts']?.[0]?.[0] ?? null),
        pages: null,
        size: '',
        description: '',
        language: '',
        coverUrl: null,
        thumbUrl: null,
        link: cleanCoverUrl(x.URL),
      };
    })
    .filter((c): c is IsbnCandidate => !!c);
}

// ---------------------------------------------------------------- Internet Archive

type IaDoc = { identifier?: string; title?: string; creator?: string | string[]; publisher?: string | string[]; date?: string; year?: string | number; imagecount?: number; language?: string | string[] };

export function parseArchive(d: unknown): IsbnCandidate[] {
  const docs = (d as { response?: { docs?: IaDoc[] } } | null)?.response?.docs ?? [];
  return docs
    .map((x): IsbnCandidate | null => {
      const title = str(x.title);
      if (!title || !x.identifier) return null;
      const cover = `https://archive.org/services/img/${encodeURIComponent(x.identifier)}`;
      return {
        ref: `archive:${x.identifier}`,
        sources: ['archive'],
        title,
        subtitle: '',
        authors: strs(x.creator),
        publisher: strs(x.publisher)[0] ?? '',
        year: yearOf(x.year ?? x.date),
        pages: null,
        size: '',
        description: '',
        language: strs(x.language)[0] ?? '',
        coverUrl: cover,
        thumbUrl: cover,
        link: `https://archive.org/details/${encodeURIComponent(x.identifier)}`,
      };
    })
    .filter((c): c is IsbnCandidate => !!c);
}

// ---------------------------------------------------------------- Ağ

export const TIMEOUT_MS = 6000;

export class SourceError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function getJson(url: string, timeout = TIMEOUT_MS): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeout), headers: { Accept: 'application/json' } });
  if (!res.ok) throw new SourceError(res.status, `HTTP ${res.status}`);
  return res.json();
}

const GOOGLE = 'https://www.googleapis.com/books/v1/volumes';

/** Google: alan sorgusu + serbest sorgu birlikte; ilk üç sonucun ayrıntısı (ölçü, büyük kapak, açıklama) ek olarak. */
export async function fetchGoogle(isbn: string, key?: string): Promise<IsbnCandidate[]> {
  const k = key ? `&key=${encodeURIComponent(key)}` : '';
  const lists = await Promise.allSettled([getJson(`${GOOGLE}?q=isbn:${isbn}&maxResults=10${k}`), getJson(`${GOOGLE}?q=${isbn}&maxResults=10${k}`)]);
  if (lists.every((l) => l.status === 'rejected')) throw (lists[0] as PromiseRejectedResult).reason;
  const seen = new Set<string>();
  const found: IsbnCandidate[] = [];
  for (const l of lists) {
    if (l.status !== 'fulfilled') continue;
    for (const c of parseGoogleList(l.value, isbn)) if (!seen.has(c.ref)) (seen.add(c.ref), found.push(c));
  }
  const detailed = await Promise.all(
    found.map(async (c, i) => {
      if (i > 2) return c;
      try {
        const v = await getJson(`${GOOGLE}/${encodeURIComponent(c.ref.slice(7))}?${k.slice(1)}`, 3500);
        const full = parseGoogleVolume(v as GVolume, isbn);
        // Ayrıntı boş alan getirebilir: listedeki değer korunur.
        return full ? { ...c, ...Object.fromEntries(Object.entries(full).filter(([, x]) => x !== '' && x != null && !(Array.isArray(x) && !x.length))) } : c;
      } catch {
        return c;
      }
    }),
  );
  return detailed as IsbnCandidate[];
}

export async function fetchOpenLibrary(isbn: string): Promise<IsbnCandidate[]> {
  const base = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json`;
  const [data, details] = await Promise.allSettled([getJson(`${base}&jscmd=data`), getJson(`${base}&jscmd=details`)]);
  if (data.status === 'rejected' && details.status === 'rejected') throw data.reason;
  const c = parseOpenLibrary(data.status === 'fulfilled' ? data.value : null, details.status === 'fulfilled' ? details.value : null, isbn);
  return c ? [c] : [];
}

export async function fetchCrossref(isbn: string): Promise<IsbnCandidate[]> {
  return parseCrossref(await getJson(`https://api.crossref.org/works?filter=isbn:${isbn}&rows=5`), isbn);
}

export async function fetchArchive(isbn: string): Promise<IsbnCandidate[]> {
  const q = encodeURIComponent(`isbn:${isbn}`);
  const fl = ['identifier', 'title', 'creator', 'publisher', 'date', 'year', 'language'].map((f) => `fl[]=${f}`).join('&');
  return parseArchive(await getJson(`https://archive.org/advancedsearch.php?q=${q}&${fl}&rows=5&output=json`));
}

export const FETCHERS: Record<SourceKey, (isbn: string, googleKey?: string) => Promise<IsbnCandidate[]>> = {
  google: fetchGoogle,
  openlibrary: (i) => fetchOpenLibrary(i),
  crossref: (i) => fetchCrossref(i),
  archive: (i) => fetchArchive(i),
};

export const SOURCE_ORDER: SourceKey[] = ['google', 'openlibrary', 'crossref', 'archive'];
