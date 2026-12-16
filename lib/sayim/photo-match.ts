// Fotoğrafla raf sayımı: künye okumasını katalogdaki kitaplarla eşleştirir. Saf ve testli (tests/unit/photo-match.test.ts).
//
// Sıra:
// 1. Geçerli ISBN katalogda varsa: kesin (aynı ISBN'li birden çok kayıt = nüshalar; oturumda alınmamış olan seçilir).
// 2. Yoksa ad benzerliği (nadir sözcükler ağır basar: "İstanbul" her kitapta geçer, "Yarımburgaz" geçmez),
//    yazar soyadı, yayınevi ve yıl. Cilt numarası farklıysa aynı eser sayılmaz.
// 3. Puan yüksek ve ikinciyle arası açıksa kesin; orta ise aday listesi; düşükse "katalogda yok".
// Hiçbir sonuç kendiliğinden yazılmaz: kontrol ekranı onaylatır.
import type { Book } from '@/lib/books/schema';
import { isbnKey } from '@/lib/isbn';
import { hasUsefulRead, parseVolume, type KunyeRead } from '@/lib/kunye/read';
import { phraseTokens } from '@/lib/search/tokenize';

export type MatchBook = Pick<Book, 'id' | 'title' | 'author' | 'authors' | 'publisher' | 'year' | 'isbn' | 'location' | 'shelfPos'>;

type Prepared = {
  b: MatchBook;
  title: string[];
  author: Set<string>;
  publisher: Set<string>;
  volume: number | null;
  isbn: string;
  /** Nüsha anahtarı: aynı ad + yazar (aynı eserin ikinci kaydı) */
  copyKey: string;
};

export type MatchIndex = { books: Prepared[]; byId: Map<string, Prepared>; idf: Map<string, number>; byIsbn: Map<string, Prepared[]>; maxIdf: number };

export type Reason = 'isbn' | 'ad' | 'yazar' | 'yayinevi' | 'yil' | 'cilt';
export type Candidate = { id: string; score: number; reasons: Reason[] };
export type MatchNote =
  /** Aynı kitap bu oturumda başka bir fotoğrafa zaten eşleşti (aynı kitap iki kez çekilmiş olabilir). */
  | 'tekrar'
  /** Eşleşen kaydın başka nüshası seçildi (ilk nüsha bu oturumda alınmıştı). */
  | 'nusha'
  /** Kayıttaki ISBN okunan ISBN'den farklı (başka baskı olabilir): ISBN yazılmaz. */
  | 'isbnFarkli'
  /** Künyede birden çok ISBN var (takım + cilt): hangisinin yazılacağı sorulur. */
  | 'cokluIsbn'
  /** Sağlama hanesi tutmayan ISBN okundu. */
  | 'isbnTutmadi'
  /** ISBN katalogda bulundu ama okunan ad o kaydın adına hiç benzemiyor: elle bakılmalı. */
  | 'adFarkli'
  /** Kitabın barkodu künyedeki ISBN'den farklı (K-55): hangisinin doğru olduğu sorulur. */
  | 'barkodFarkli';
export type MatchKind = 'kesin' | 'aday' | 'yok' | 'okunamadi';
export type MatchResult = { kind: MatchKind; candidates: Candidate[]; notes: MatchNote[]; /** Kesin eşleşmede kitaba yazılacak ISBN (kitapta yoksa). */ isbn: string | null };

/** Ad karşılaştırmasında anlam taşımayan sözcükler. */
const TITLE_STOP = new Set(['ve', 'ile', 'bir', 'bu', 'su', 'de', 'da', 'ki', 'mi', 'the', 'of', 'and', 'a', 'an', 'in', 'on', 'le', 'la', 'les', 'des', 'du', 'et']);
/** Yayınevi adlarında her yerde geçen sözcükler. */
const PUB_STOP = new Set([
  'yayinlari', 'yayinevi', 'yayincilik', 'yayin', 'yay', 'yayinlar', 'kitap', 'kitaplari', 'kitabevi', 'kitapcilik', 'ltd', 'sti', 'as', 'a', 's', 'tic', 'san', 've',
  'matbaasi', 'matbaa', 'basimevi', 'press', 'publishing', 'publications', 'books', 'dagitim', 'yayinlari̇',
]);
const GENERIC_AUTHOR = new Set(['kollektif', 'kolektif', 'anonim', 'kolektıf', 'cesitli', 'yazarlar']);

const tokens = (s: string) => phraseTokens(s).filter((t) => t.length > 1 && !TITLE_STOP.has(t));

/** Addaki cilt numarası: "2. CİLT", "CİLT II", "CİLT: 3", "2. KİTAP". */
export function volumeOf(title: string): number | null {
  // phraseTokens Roma rakamlarını çevirir; tek "I" ROMAN tablosunda yok (sözcük de olabilir), burada 1 sayılır
  const t = phraseTokens(title).map((x) => (x === 'i' ? '1' : x));
  for (let i = 0; i < t.length; i++) {
    if (t[i] === 'cilt' || t[i] === 'c' || t[i] === 'kitap') {
      const prev = Number(t[i - 1]);
      const next = Number(t[i + 1]);
      if (Number.isInteger(prev) && prev > 0 && prev < 200 && /\d/.test(t[i - 1] ?? '')) return prev;
      if (Number.isInteger(next) && next > 0 && next < 200 && /\d/.test(t[i + 1] ?? '')) return next;
    }
  }
  return null;
}

function authorTokens(b: Pick<Book, 'author' | 'authors'>): Set<string> {
  const s = new Set<string>();
  for (const a of [b.author, ...b.authors]) for (const t of phraseTokens(a ?? '')) if (t.length > 1) s.add(t);
  return s;
}

function pubTokens(p: string): Set<string> {
  return new Set(phraseTokens(p).filter((t) => t.length > 1 && !PUB_STOP.has(t)));
}

export function buildMatchIndex(list: MatchBook[]): MatchIndex {
  const books: Prepared[] = list.map((b) => {
    const title = tokens(b.title);
    const author = authorTokens(b);
    return {
      b,
      title,
      author,
      publisher: pubTokens(b.publisher),
      volume: volumeOf(b.title),
      isbn: b.isbn ? isbnKey(b.isbn) : '',
      copyKey: `${[...new Set(title)].sort().join(' ')}|${[...author].sort().join(' ')}`,
    };
  });
  const df = new Map<string, number>();
  for (const p of books) for (const t of new Set(p.title)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = Math.max(1, books.length);
  const idf = new Map<string, number>();
  let maxIdf = 1;
  for (const [t, c] of df) {
    const v = Math.log(1 + n / c);
    idf.set(t, v);
    if (v > maxIdf) maxIdf = v;
  }
  const byIsbn = new Map<string, Prepared[]>();
  for (const p of books) {
    if (!p.isbn) continue;
    const arr = byIsbn.get(p.isbn) ?? [];
    arr.push(p);
    byIsbn.set(p.isbn, arr);
  }
  return { books, byId: new Map(books.map((p) => [p.b.id, p])), idf, byIsbn, maxIdf };
}

/** İki sözcük aynı mı? Türkçe ekler için: uzun sözcükte biri ötekinin başıysa kısmi eşleşme. */
function tokenMatch(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length >= 5 && b.length >= 5 && Math.abs(a.length - b.length) <= 4 && (a.startsWith(b) || b.startsWith(a))) return 0.8;
  return 0;
}

/** Ağırlıklı Dice: ortak sözcüklerin (nadirlik ağırlıklı) payı. Kataloğa hiç girmemiş sözcük en nadir sayılır. */
function titleSim(read: string[], book: string[], idx: MatchIndex): number {
  if (!read.length || !book.length) return 0;
  const w = (t: string) => idx.idf.get(t) ?? idx.maxIdf;
  const used = new Set<number>();
  let common = 0;
  for (const r of read) {
    let best = 0;
    let at = -1;
    book.forEach((b, i) => {
      if (used.has(i)) return;
      const m = tokenMatch(r, b);
      if (m > best) {
        best = m;
        at = i;
      }
    });
    if (at >= 0) {
      used.add(at);
      common += best * (w(r) + w(book[at])) / 2;
    }
  }
  const total = read.reduce((s, t) => s + w(t), 0) + book.reduce((s, t) => s + w(t), 0);
  return total ? (2 * common) / total : 0;
}

function scoreOne(read: KunyeRead, readTitles: string[][], readAuthors: string[][], readPub: Set<string>, p: Prepared, idx: MatchIndex) {
  const reasons: Reason[] = [];
  const t = Math.max(...readTitles.map((rt) => titleSim(rt, p.title, idx)));
  if (t >= 0.6) reasons.push('ad');

  // Yazar: okunan her yazarın soyadı (son sözcük) kayıtta geçiyor mu?
  let a = 0.5;
  const generic = [...p.author].some((x) => GENERIC_AUTHOR.has(x));
  if (readAuthors.length && p.author.size && !generic) {
    const hit = readAuthors.some((ra) => {
      const last = ra[ra.length - 1];
      return !!last && [...p.author].some((x) => tokenMatch(last, x) >= 0.8);
    });
    a = hit ? 1 : 0.1;
    if (hit) reasons.push('yazar');
  }

  let pub = 0.5;
  if (readPub.size && p.publisher.size) {
    let c = 0;
    for (const x of readPub) if ([...p.publisher].some((y) => tokenMatch(x, y) >= 0.8)) c++;
    pub = c / Math.min(readPub.size, p.publisher.size);
    if (pub >= 0.5) reasons.push('yayinevi');
    else pub = 0.2;
  }

  let y = 0.5;
  if (p.b.year && (read.year || read.firstYear)) {
    const d = Math.min(...[read.year, read.firstYear].filter((v): v is number => v != null).map((v) => Math.abs(v - p.b.year!)));
    y = d === 0 ? 1 : d <= 1 ? 0.7 : d <= 5 ? 0.35 : 0;
    if (d <= 1) reasons.push('yil');
  }

  let score = 0.62 * t + 0.18 * a + 0.1 * pub + 0.1 * y;
  // Ad tutmuyorsa yazar ve yayınevi tek başına kitabı bulmuş sayılmaz
  if (t < 0.35) score *= 0.5;
  // Farklı cilt: aynı eser değil
  if (read.volume != null && p.volume != null) {
    if (read.volume !== p.volume) score = Math.min(score, 0.3);
    else {
      score = Math.min(1, score + 0.05);
      reasons.push('cilt');
    }
  }
  return { score, t, reasons };
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Tek okumayı eşleştirir. `taken`: bu oturumda başka fotoğraflara verilmiş kitaplar.
 * `shelfId`: sayılan raf (nüshalar arasında önce bu raftaki ya da rafsız olan seçilir).
 */
export function matchRead(read: KunyeRead | null, idx: MatchIndex, taken: ReadonlySet<string> = new Set(), shelfId = ''): MatchResult {
  if (!read || !hasUsefulRead(read)) return { kind: 'okunamadi', candidates: [], notes: read?.badIsbns.length ? ['isbnTutmadi'] : [], isbn: null };
  const notes: MatchNote[] = [];
  if (read.badIsbns.length && !read.isbns.length) notes.push('isbnTutmadi');

  // Nüshalar arasında tercih: alınmamış, bu rafta ya da rafsız olan önce
  const prefer = (list: Prepared[]) =>
    [...list].sort((x, y) => {
      const k = (p: Prepared) => (taken.has(p.b.id) ? 4 : 0) + (p.b.location === shelfId ? 0 : p.b.location ? 2 : 1);
      return k(x) - k(y);
    });

  // 1. ISBN
  const byIsbn = [...new Map(read.isbns.flatMap((i) => idx.byIsbn.get(i) ?? []).map((p) => [p.b.id, p])).values()];
  if (byIsbn.length) {
    // Takım ISBN'i birden çok cilde yazılmış olabilir: farklı eserler varsa cilt numarası ayırır, ayıramazsa sorulur
    let pool = byIsbn;
    if (new Set(pool.map((p) => p.copyKey)).size > 1 && read.volume != null) {
      const same = pool.filter((p) => p.volume === read.volume);
      if (same.length) pool = same;
    }
    const ordered = prefer(pool);
    const rest = prefer(byIsbn.filter((p) => !pool.includes(p)));
    const candidates = [...ordered, ...rest].map((p) => ({ id: p.b.id, score: 1, reasons: ['isbn'] as Reason[] }));
    const first = ordered[0];
    if (new Set(ordered.map((p) => p.copyKey)).size > 1) return { kind: 'aday', candidates, notes, isbn: null };
    if (taken.has(first.b.id)) return { kind: 'aday', candidates, notes: [...notes, 'tekrar'], isbn: null };
    // ISBN tutuyor ama ad bambaşka: ISBN yanlış okunmuş (sağlaması tesadüfen tutan) ya da kayıt hatalı olabilir
    const rt = tokens(read.title ?? '');
    if (rt.length && first.title.length && titleSim(rt, first.title, idx) < 0.2) return { kind: 'aday', candidates, notes: [...notes, 'adFarkli'], isbn: null };
    if (ordered.length > 1 && ordered.some((p) => taken.has(p.b.id))) notes.push('nusha');
    return { kind: 'kesin', candidates, notes, isbn: null };
  }

  // 2. Ad, yazar, yayınevi, yıl
  const readTitles = [tokens(read.title ?? '')];
  if (read.subtitle) readTitles.push(tokens(`${read.title ?? ''} ${read.subtitle}`));
  const readAuthors = read.authors.map((x) => phraseTokens(x).filter((t) => t.length > 1)).filter((x) => x.length);
  const readPub = pubTokens(read.publisher ?? '');
  const scored = idx.books
    .map((p) => ({ p, ...scoreOne(read, readTitles, readAuthors, readPub, p, idx) }))
    .filter((s) => s.score >= 0.3)
    .sort((x, y) => y.score - x.score)
    .slice(0, 12);

  const isbnNotes = (p: Prepared): { notes: MatchNote[]; isbn: string | null } => {
    if (!read.isbns.length) return { notes: [], isbn: null };
    if (p.isbn && !read.isbns.includes(p.isbn)) return { notes: ['isbnFarkli'], isbn: null };
    if (p.isbn) return { notes: [], isbn: null };
    if (read.isbns.length > 1) return { notes: ['cokluIsbn'], isbn: null };
    return { notes: [], isbn: read.isbns[0] };
  };

  const top = scored[0];
  if (!top || top.score < 0.45) return { kind: 'yok', candidates: scored.slice(0, 3).map((s) => ({ id: s.p.b.id, score: round(s.score), reasons: s.reasons })), notes, isbn: null };

  // Aynı eserin nüshaları tek aday gibi sayılır: ikinciyle arayı nüsha olmayan ilk rakip belirler
  const copies = scored.filter((s) => s.p.copyKey === top.p.copyKey && Math.abs(s.score - top.score) < 1e-6);
  const rival = scored.find((s) => s.p.copyKey !== top.p.copyKey);
  const clear = top.score >= 0.78 && top.t >= 0.7 && (!rival || rival.score <= top.score - 0.1);
  const ordered = prefer(copies.map((c) => c.p));
  const pick = ordered[0];
  const list = [...ordered.map((p) => scored.find((s) => s.p === p)!), ...scored.filter((s) => !copies.includes(s))].slice(0, 5);
  const candidates = list.map((s) => ({ id: s.p.b.id, score: round(s.score), reasons: s.reasons }));

  if (clear) {
    if (taken.has(pick.b.id)) return { kind: 'aday', candidates, notes: [...notes, 'tekrar'], isbn: null };
    const extra = isbnNotes(pick);
    if (ordered.length > 1 && ordered.some((p) => taken.has(p.b.id))) notes.push('nusha');
    return { kind: 'kesin', candidates, notes: [...notes, ...extra.notes], isbn: extra.isbn };
  }
  return { kind: 'aday', candidates, notes, isbn: null };
}

/** Seçilen kitaba yazılacak ISBN (kitapta ISBN yoksa ve künyede tek geçerli ISBN varsa). */
export function isbnFor(read: KunyeRead | null, book: Pick<Book, 'isbn'> | undefined): string | null {
  if (!read || !book || book.isbn || read.isbns.length !== 1) return null;
  return read.isbns[0];
}

/**
 * Bir oturumdaki bütün okumaları sırayla eşleştirir: bir kitap bir fotoğrafa verilince sonrakiler için
 * "alınmış" sayılır (iki nüsha varsa ikinci fotoğraf ikinci nüshaya gider). `fixed`: kullanıcının elle
 * seçtikleri (sıra no → kitap kimliği); onlar da alınmış sayılır.
 */
export function matchSession(reads: (KunyeRead | null)[], idx: MatchIndex, shelfId = '', fixed: ReadonlyMap<number, string> = new Map()): MatchResult[] {
  const taken = new Set<string>(fixed.values());
  return reads.map((r, i) => {
    if (fixed.has(i)) return { kind: 'kesin', candidates: [{ id: fixed.get(i)!, score: 1, reasons: [] }], notes: [], isbn: null } satisfies MatchResult;
    const m = matchRead(r, idx, taken, shelfId);
    if (m.kind === 'kesin' && m.candidates[0]) {
      // Nüsha seçimi: alınmamış ilk aday
      const id = m.candidates.find((c) => !taken.has(c.id))?.id ?? m.candidates[0].id;
      taken.add(id);
      if (id !== m.candidates[0].id) m.candidates.sort((a, b) => (a.id === id ? -1 : b.id === id ? 1 : 0));
    }
    return m;
  });
}

export { parseVolume };
