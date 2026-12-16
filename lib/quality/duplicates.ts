// Olası çift kayıtlar (Ö5). Veri üç kaynaktan birleşti (eski toplu içe aktarma, Android, Firestore):
// aynı kitabın iki kaydı olabilir. Hiçbir şey kendiliğinden silinmez; liste yalnız öneridir.
// Saf; testlenir (tests/unit/quality-duplicates.test.ts).
import type { Book } from '@/lib/books/schema';
import { checkIsbn } from '@/lib/isbn';
import { keyOf } from '@/lib/search/facets';
import { fold } from '@/lib/search/fold';
import { editDistance, looseKey } from './names';

export type DupLevel = 'kesin' | 'olasi';

export type DupGroup = {
  /** Kararlı kimlik: sıralı kitap kimlikleri. */
  id: string;
  level: DupLevel;
  /** Kısa gerekçeler: "aynı ad ve yazar", "yılları farklı" … */
  why: string[];
  ids: string[];
};

/** Ad anahtarı: katlanmış, noktalama yok, tek boşluk. */
export function titleKey(title: string): string {
  return fold(title)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Addaki sayılar (cilt, yıl, sayı). Farklıysa ayrı ciltlerdir: "İSTANBUL ANSİKLOPEDİSİ 1" ≠ "… 2". */
function digitsOf(title: string): string {
  return (title.match(/\d+/g) ?? []).map((d) => String(Number(d))).join(',');
}

/** Roma rakamlı ciltler: "CİLT II" ≠ "CİLT III". */
function romanOf(key: string): string {
  return key
    .split(' ')
    .filter((w) => /^(i{1,3}|iv|v|vi{1,3}|ix|x{1,3})$/.test(w) && w !== 'i')
    .join(',');
}

const ANON = new Set(['kollektif', 'kolektif', 'anonim', 'kolektıf']);

function authorKeys(b: Book): Set<string> {
  return new Set(b.authors.map((a) => looseKey(a, 'author')).filter((k) => k && !ANON.has(k)));
}

function isbnOf(b: Book): string | null {
  if (!b.isbn) return null;
  const c = checkIsbn(b.isbn);
  return c.ok ? c.isbn : null;
}

type Pair = { a: Book; b: Book; level: DupLevel; why: string[] };

/** İki kayıt aynı kitap olabilir mi? null: değil. */
export function comparePair(a: Book, b: Book, sameTitle: boolean): Pair | null {
  if (digitsOf(a.title) !== digitsOf(b.title)) return null;
  if (romanOf(titleKey(a.title)) !== romanOf(titleKey(b.title))) return null;
  if (a.collection !== b.collection) return null;

  const ia = isbnOf(a);
  const ib = isbnOf(b);
  if (ia && ib && ia === ib) return { a, b, level: 'kesin', why: ['aynı ISBN'] };

  const aa = authorKeys(a);
  const ab = authorKeys(b);
  const sharedAuthor = [...aa].some((k) => ab.has(k));
  const noAuthor = aa.size === 0 || ab.size === 0;
  if (!sharedAuthor && !noAuthor) return null; // aynı adlı başka kitap (ör. "İSTANBUL")

  const yearsDiffer = a.year != null && b.year != null && a.year !== b.year;
  const pubsDiffer = !!keyOf(a.publisher) && !!keyOf(b.publisher) && looseKey(a.publisher, 'publisher') !== looseKey(b.publisher, 'publisher');
  // Yazarı belirsiz (boş ya da "Kollektif") kayıt, aynı adlı her kitapla eşleşmesin: yıl ve yayınevi de tutmalı.
  if (!sharedAuthor && (yearsDiffer || pubsDiffer)) return null;

  const why: string[] = [sameTitle ? 'aynı ad' : 'adı çok benzer'];
  why.push(sharedAuthor ? 'aynı yazar' : 'birinde yazar yok');
  let level: DupLevel = sameTitle && sharedAuthor ? 'kesin' : 'olasi';

  if (yearsDiffer) {
    why.push('yılları farklı (ayrı baskı olabilir)');
    level = 'olasi';
  }
  if (ia && ib && ia !== ib) {
    why.push('ISBN’leri farklı (ayrı baskı olabilir)');
    level = 'olasi';
  }
  if (pubsDiffer) {
    why.push('yayınevleri farklı');
    level = 'olasi';
  }
  return { a, b, level, why };
}

/** Ad benzerliği: kelime sayısı aynı, yalnız bir kelimede tek harf farkı (en az 5 harflik kelimede). */
function nearTitle(x: string, y: string): boolean {
  const xs = x.split(' ');
  const ys = y.split(' ');
  if (xs.length !== ys.length || xs.length < 2) return false;
  let diff = -1;
  for (let i = 0; i < xs.length; i++)
    if (xs[i] !== ys[i]) {
      if (diff >= 0) return false;
      diff = i;
    }
  if (diff < 0) return false;
  const [p, q] = [xs[diff], ys[diff]];
  return Math.min(p.length, q.length) >= 5 && !/\d/.test(p + q) && editDistance(p, q, 1) <= 1;
}

/**
 * Olası çiftleri gruplar. `dismissed(a, b)`: kullanıcı "ayrı kitaplar" dediyse true (grup kurulmaz).
 * Bir grupta en çok 6 kitap: daha büyüğü çift değil, genel bir addır.
 */
export function findDuplicates(books: readonly Book[], dismissed: (a: string, b: string) => boolean = () => false): DupGroup[] {
  const byTitle = new Map<string, Book[]>();
  for (const b of books) {
    const k = titleKey(b.title);
    if (k.length < 3) continue;
    const arr = byTitle.get(k);
    if (arr) arr.push(b);
    else byTitle.set(k, [b]);
  }

  const pairs: Pair[] = [];
  const consider = (a: Book, b: Book, same: boolean) => {
    if (a.id === b.id || dismissed(a.id, b.id)) return;
    const p = comparePair(a, b, same);
    if (p) pairs.push(p);
  };

  // 1) Aynı ad.
  for (const arr of byTitle.values()) {
    if (arr.length < 2 || arr.length > 12) continue;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) consider(arr[i], arr[j], true);
  }

  // 2) Çok benzer ad (tek harf): kelime sayısı + bir kelime maskeli imza ile adaylar.
  const masked = new Map<string, string[]>();
  for (const k of byTitle.keys()) {
    const ws = k.split(' ');
    if (ws.length < 2) continue;
    ws.forEach((w, i) => {
      if (w.length < 5) return;
      const sig = `${i}|${ws.map((x, j) => (j === i ? '*' : x)).join(' ')}`;
      const arr = masked.get(sig);
      if (arr) arr.push(k);
      else masked.set(sig, [k]);
    });
  }
  const seenKeys = new Set<string>();
  for (const keys of masked.values()) {
    if (keys.length < 2 || keys.length > 50) continue;
    for (let i = 0; i < keys.length; i++)
      for (let j = i + 1; j < keys.length; j++) {
        const pk = keys[i] < keys[j] ? `${keys[i]}\n${keys[j]}` : `${keys[j]}\n${keys[i]}`;
        if (seenKeys.has(pk) || !nearTitle(keys[i], keys[j])) continue;
        seenKeys.add(pk);
        for (const a of byTitle.get(keys[i])!) for (const b of byTitle.get(keys[j])!) consider(a, b, false);
      }
  }

  // 3) Aynı ISBN, farklı ad: ad farklı yazılmış olabilir ya da ISBN yanlış girilmiş.
  const byIsbn = new Map<string, Book[]>();
  for (const b of books) {
    const i = isbnOf(b);
    if (!i) continue;
    const arr = byIsbn.get(i);
    if (arr) arr.push(b);
    else byIsbn.set(i, [b]);
  }
  for (const arr of byIsbn.values()) {
    if (arr.length < 2 || arr.length > 6) continue;
    for (let i = 0; i < arr.length; i++)
      for (let j = i + 1; j < arr.length; j++) {
        const [a, b] = [arr[i], arr[j]];
        if (titleKey(a.title) === titleKey(b.title) || a.collection !== b.collection || dismissed(a.id, b.id)) continue;
        pairs.push({ a, b, level: 'olasi', why: ['aynı ISBN', 'adları farklı (biri yanlış girilmiş olabilir)'] });
      }
  }

  // Gruplar: çiftleri birleştir (A~B, B~C → A,B,C).
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    const p = parent.get(x) ?? x;
    if (p === x) return x;
    const r = find(p);
    parent.set(x, r);
    return r;
  };
  for (const p of pairs) {
    const ra = find(p.a.id);
    const rb = find(p.b.id);
    if (ra !== rb) parent.set(rb, ra);
  }
  const groups = new Map<string, { ids: Set<string>; level: DupLevel; why: Set<string> }>();
  for (const p of pairs) {
    const r = find(p.a.id);
    let g = groups.get(r);
    if (!g) groups.set(r, (g = { ids: new Set(), level: 'kesin', why: new Set() }));
    g.ids.add(p.a.id);
    g.ids.add(p.b.id);
    if (p.level === 'olasi') g.level = 'olasi';
    for (const w of p.why) g.why.add(w);
  }
  const out: DupGroup[] = [];
  for (const g of groups.values()) {
    if (g.ids.size > 6) continue;
    const ids = [...g.ids].sort();
    out.push({ id: ids.join('|'), level: g.level, why: [...g.why], ids });
  }
  return out.sort((a, b) => Number(a.level === 'olasi') - Number(b.level === 'olasi') || a.id.localeCompare(b.id));
}

/** Kitap belgesindeki "ayrı kitaplar" işaretleri (`notDuplicateOf`). */
export function dismissedFrom(rawOf: (id: string) => Record<string, unknown> | undefined) {
  return (a: string, b: string) => {
    const has = (x: string, y: string) => {
      const v = rawOf(x)?.notDuplicateOf;
      return Array.isArray(v) && v.includes(y);
    };
    return has(a, b) || has(b, a);
  };
}

/** Birleştirme: tutulan kayıtta boş olan alanlar, çöpe gidecek kayıttan doldurulur (kapak hariç). */
export const FILLABLE = [
  ['author', 'Yazar'],
  ['publisher', 'Yayınevi'],
  ['year', 'Yıl'],
  ['pages', 'Sayfa'],
  ['size', 'Ebat'],
  ['isbn', 'ISBN'],
  ['description', 'Açıklama'],
  ['price', 'Alış fiyatı'],
  ['currentValue', 'Güncel değer'],
  ['location', 'Raf'],
] as const;

export type FillField = (typeof FILLABLE)[number][0];

const FIRESTORE_NAME: Record<FillField, string> = {
  author: 'author',
  publisher: 'publisher',
  year: 'year',
  pages: 'pages',
  size: 'size',
  isbn: 'isbn',
  description: 'description',
  price: 'price',
  currentValue: 'current_value',
  location: 'location',
};

const empty = (v: unknown) => v == null || v === '' || v === 0;

export type FillPlan = { field: FillField; label: string; firestore: string; value: unknown }[];

/** Hangi alanlar doldurulacak. Raf yalnız tutulan kayıt rafsızsa ve öbürü gerçek bir raftaysa. */
export function planFill(keep: Book, drop: Book, shelfIds: ReadonlySet<string>): { fill: FillPlan; topics: string[]; tags: string[] } {
  const fill: FillPlan = [];
  for (const [field, label] of FILLABLE) {
    const k = keep[field];
    const d = drop[field];
    if (!empty(k) || empty(d)) continue;
    if (field === 'location' && (shelfIds.has(keep.location) || !shelfIds.has(drop.location))) continue;
    if (field === 'isbn' && !checkIsbn(String(d)).ok) continue;
    fill.push({ field, label, firestore: FIRESTORE_NAME[field], value: d });
  }
  const topics = drop.topics.filter((t) => !keep.topics.includes(t));
  const tags = drop.tags.filter((t) => !keep.tags.some((x) => keyOf(x) === keyOf(t)));
  return { fill, topics, tags };
}
