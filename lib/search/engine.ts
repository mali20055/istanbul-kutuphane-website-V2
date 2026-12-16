// Arama motoru (SEARCH.md §3, §6). Referans: docs/reference/search-prototype.mjs.
// İlke: hiçbir şey gizlenmez — tüm terimleri içeren her kitap sonuçta, sınır yok.
import MiniSearch, { type Query, type SearchResult } from 'minisearch';
import type { Book } from '@/lib/books/schema';
import { indexTokenize, phraseTokens, ROMAN, shelfMatches, tokenize, words } from './tokenize';
import { cleanIsbn, isbnKey } from '@/lib/isbn';
import { stems } from './stem';
import { expandTerm } from './synonyms';
import { fold } from './fold';
import { isEmptyQuery, parseQuery, type ParsedQuery } from './queryParser';

export type IndexedDoc = { id: string; title: string; author: string; publisher: string; shelf: string; tags: string; isbn: string; year: string };

export type SearchOutcome = {
  ids: string[];
  scores: Map<string, number>;
  relaxed: boolean;
  parsed: ParsedQuery;
  /** Vurgulanacak katlanmış terimler. */
  highlightTerms: string[];
  /** Açıklamasında geçen ama ana sonuçta olmayanlar (K-16 önerisi: ayrı bölüm). */
  descriptionOnly: string[];
};

const BOOST = { title: 3, author: 2, publisher: 1, shelf: 1, tags: 1.5, isbn: 1, year: 0.6 };

// Rakam içeren belirteçlerde bulanıklık yok: "1985" 1975'i, bir ISBN başka bir ISBN'i bulmamalı.
// Yayın yılı belirteci (y1985) önek de almaz (H11 ve yıl bulanıklığı).
function termOptions() {
  return {
    prefix: (t: string) => t.length >= 2 && !/^y\d{4}$/.test(t),
    fuzzy: (t: string) => (/\d/.test(t) ? false : t.length >= 5 ? 0.2 : t.length === 4 ? 1 : false),
  };
}

/** Sorgunun tamamı bir ISBN mi? Yalnız 10 ya da 13 hane (tire ve boşluk serbest); başka sayılar ISBN sayılmaz. */
export function asIsbnQuery(raw: string): string[] | null {
  const s = raw.trim();
  if (!/^[\d\s-]+[xX]?$/.test(s)) return null;
  const d = cleanIsbn(s);
  if (d.length !== 10 && d.length !== 13) return null;
  // Kanonik 13'lük biçim (geçerliyse) ve yazılan ham rakamlar: kayıttaki ISBN hatalıysa da birebir tutsun.
  return [...new Set([isbnKey(d), d])];
}

/** Kelime grubu: alternatifler (VEYA), her alternatif belirteçlerin VE'si. */
type Group = string[][];

const YEAR = /^(1[0-9]|20)\d\d$/;
const ISBN = /^(?=(?:[^\d]*\d){9})[\d-]{9,17}[xX]?$/;

/**
 * Serbest metni kelime gruplarına ayırır (SEARCH.md §4.2'nin sorgu tarafı):
 * - kesmeli kelime: kesmeden sonrası çekim ekidir, sadece kök aranır ya da birleşik hal ("istanbul'un" → istanbul | istanbulun)
 * - tireli kelime: parçalar ya da birleşik hal ("kasr-ı" → kasr+ı | kasri)
 * - Roma rakamı: kendisi ya da Arap karşılığı ("xix" → xix | 19)
 * - dört haneli yıl: başlıkta geçen ya da yayın yılı ("1985" → 1985 | y1985)
 * - ISBN: tire ve boşluksuz rakam dizisi
 */
export function queryGroups(raw: string): Group[] {
  const compact = raw.replace(/\s+/g, '');
  if (ISBN.test(compact) && compact.replace(/\D/g, '').length >= 10) return [[[fold(compact.replace(/-/g, ''))]]];
  const groups: Group[] = [];
  for (const w of words(raw)) {
    const apo = /['’]/.test(w);
    const head = apo ? w.split(/['’]+/)[0] : w;
    const parts = head.split(/-+/).filter(Boolean);
    const whole = w.split(/['’-]+/).filter(Boolean).join('');
    if (!parts.length) continue;
    const alts: string[][] = [parts];
    if (parts.length > 1 || whole !== parts[0]) alts.push([whole]);
    if (parts.length === 1) {
      const t = parts[0];
      if (ROMAN[t]) alts.push([String(ROMAN[t])]);
      if (YEAR.test(t)) alts.push([`y${t}`]);
    }
    groups.push(alts);
  }
  return groups;
}

export class SearchEngine {
  private ms: MiniSearch<IndexedDoc>;
  private desc: MiniSearch<{ id: string; description: string }>;
  private books = new Map<string, Book>();
  /** Açıklama dizinine henüz eklenmemiş açıklamalar (açılışı hızlandırmak için arka planda eklenir). */
  private descQueue = new Map<string, string>();
  private norm = new Map<string, { title: string; author: string; tokens: string[]; phrase: string; ptokens: string[] }>();
  /** ISBN anahtarı (kanonik 13'lük ya da ham rakamlar) → kitaplar. ISBN araması tam eşleşmedir. */
  private isbns = new Map<string, Set<string>>();
  private shelfCode: (b: Book) => string;
  /** Dizindeki tüm belirteçler (sıralı): "bu kelime kitaplıkta önek olarak geçiyor mu?" için. */
  private docTokens = new Map<string, string[]>();
  /** Kitabın dizindeki raf kodu: raf değişince yalnız değişenler yeniden dizinlensin. */
  private shelfOf = new Map<string, string>();
  private vocab: string[] = [];
  private vocabDirty = true;

  constructor(shelfCode: (b: Book) => string = () => '') {
    this.shelfCode = shelfCode;
    this.ms = new MiniSearch<IndexedDoc>({
      idField: 'id',
      fields: ['title', 'author', 'publisher', 'shelf', 'tags', 'isbn', 'year'],
      tokenize: (text) => indexTokenize(text),
      processTerm: (t) => t,
      searchOptions: { boost: BOOST, ...termOptions(), combineWith: 'AND', tokenize },
    });
    this.desc = new MiniSearch({
      idField: 'id',
      fields: ['description'],
      tokenize,
      processTerm: (t) => t,
      searchOptions: { prefix: (t: string) => t.length >= 3, combineWith: 'AND' },
    });
  }

  private toDoc(b: Book): IndexedDoc {
    return {
      id: b.id,
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      shelf: this.shelfCode(b),
      tags: b.tags.join(' '),
      isbn: (b.isbn ?? '').replace(/[^\dXx]/g, ''),
      year: b.year != null ? `y${b.year}` : '',
    };
  }

  private trackTokens(doc: IndexedDoc) {
    this.shelfOf.set(doc.id, doc.shelf);
    this.docTokens.set(doc.id, [doc.title, doc.author, doc.publisher, doc.shelf, doc.tags, doc.isbn].flatMap((f) => indexTokenize(f)));
    this.vocabDirty = true;
  }

  /** Kitaplıkta bu önekle başlayan bir belirteç var mı? (ikili arama) */
  private hasPrefix(t: string) {
    if (this.vocabDirty) {
      const all = new Set<string>();
      for (const list of this.docTokens.values()) for (const tok of list) all.add(tok);
      this.vocab = [...all].sort();
      this.vocabDirty = false;
    }
    let lo = 0;
    let hi = this.vocab.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.vocab[mid] < t) lo = mid + 1;
      else hi = mid;
    }
    return lo < this.vocab.length && this.vocab[lo].startsWith(t);
  }

  /**
   * Kullanıcının yazdığı biçim kitaplıkta hiç geçmiyorsa denenecek kökler ("yalilariyla" → yali).
   * Yazılan biçim geçiyorsa kök eklenmez: "evliya" yazana "evlilik" gelmesin.
   */
  private stemsFor(t: string) {
    if (t.length < 5 || this.hasPrefix(t)) return [];
    return stems(t).filter((s) => this.hasPrefix(s));
  }

  private tokenQuery(t: string): Query {
    if (t === 'kollektif' || t === 'kolektif') return { queries: ['kollektif', 'kolektif'], combineWith: 'OR', ...termOptions() };
    const exp = expandTerm(t);
    if (exp.length > 1) return { queries: exp, combineWith: 'AND', ...termOptions() };
    const st = this.stemsFor(t);
    if (!st.length) return { queries: [t], ...termOptions() };
    return { queries: [{ queries: [t], ...termOptions() }, { queries: st, combineWith: 'OR', prefix: true, fuzzy: false }], combineWith: 'OR' };
  }

  private groupsQuery(groups: Group[]): Query {
    const parts: Query[] = groups.map((alts) => {
      const qs: Query[] = alts.map((toks) => (toks.length === 1 ? this.tokenQuery(toks[0]) : { queries: toks.map((t) => this.tokenQuery(t)), combineWith: 'AND' }));
      return qs.length === 1 ? qs[0] : { queries: qs, combineWith: 'OR' };
    });
    return parts.length === 1 ? parts[0] : { queries: parts, combineWith: 'AND' };
  }

  /**
   * Bir serbest terimi sorgu ağacına çevirir. Yan yana iki basit kelime birleşik yazılmış olarak da
   * aranır ("sultan ahmet" → … | sultanahmet), çünkü kitap adında bitişik olabilir.
   */
  private termQuery(raw: string, fields?: string[]): Query | null {
    const groups = queryGroups(raw);
    if (!groups.length) return null;
    const variants: Query[] = [this.groupsQuery(groups)];
    if (groups.length >= 2 && groups.length <= 5) {
      for (let i = 0; i + 1 < groups.length; i++) {
        const a = groups[i];
        const b = groups[i + 1];
        if (a[0].length !== 1 || b[0].length !== 1) continue;
        const joined = a[0][0] + b[0][0];
        if (/\d/.test(joined) || a[0][0].length < 2 || b[0][0].length < 2) continue;
        variants.push(this.groupsQuery([...groups.slice(0, i), [[joined]], ...groups.slice(i + 2)]));
      }
    }
    const q: Query = variants.length === 1 ? variants[0] : { queries: variants, combineWith: 'OR' };
    return fields ? { queries: [q], combineWith: 'AND', fields } : q;
  }

  /** Vurgu için: kullanıcı terimleri, eşanlamlılar ve kullanılan kökler. */
  private highlightFor(raw: string) {
    const out: string[] = [];
    for (const alts of queryGroups(raw)) for (const toks of alts) for (const t of toks) out.push(...expandTerm(t), ...this.stemsFor(t));
    return out.filter((t) => !/^y\d{4}$/.test(t));
  }

  private remember(b: Book) {
    this.books.set(b.id, b);
    const pt = [phraseTokens(b.title), phraseTokens(b.author), phraseTokens(b.publisher)];
    this.norm.set(b.id, {
      title: tokenize(b.title).join(' '),
      author: tokenize(b.author).join(' '),
      tokens: tokenize(`${b.title} ${b.author} ${b.publisher}`),
      // alanlar arası ifade eşleşmesi olmasın diye ayraçlı
      phrase: ` ${pt.map((t) => t.join(' ')).join(' | ')} `,
      ptokens: pt.flat(),
    });
    for (const k of this.isbnKeys(b)) {
      let set = this.isbns.get(k);
      if (!set) this.isbns.set(k, (set = new Set()));
      set.add(b.id);
    }
  }

  private isbnKeys(b: Book): string[] {
    const d = b.isbn ? cleanIsbn(b.isbn) : '';
    return d.length >= 10 ? [...new Set([isbnKey(d), d])] : [];
  }

  addAll(list: Book[]) {
    for (const b of list) this.remember(b);
    const docs = list.map((b) => this.toDoc(b));
    for (const d of docs) this.trackTokens(d);
    this.ms.addAll(docs);
    // Açıklama dizini kurulumun ~%85'i: kuyruğa alınır, buildDescriptions() ile parça parça eklenir.
    for (const b of list) if (b.description) this.descQueue.set(b.id, b.description);
  }

  upsert(b: Book) {
    if (this.books.has(b.id)) this.remove(b.id);
    this.remember(b);
    const doc = this.toDoc(b);
    this.trackTokens(doc);
    this.ms.add(doc);
    if (b.description) this.descQueue.set(b.id, b.description);
  }

  remove(id: string) {
    if (!this.books.has(id)) return;
    this.ms.discard(id);
    this.descQueue.delete(id);
    if (this.desc.has(id)) this.desc.discard(id);
    const old = this.books.get(id)!;
    for (const k of this.isbnKeys(old)) {
      const set = this.isbns.get(k);
      set?.delete(id);
      if (set && !set.size) this.isbns.delete(k);
    }
    this.books.delete(id);
    this.norm.delete(id);
    this.docTokens.delete(id);
    this.shelfOf.delete(id);
    this.vocabDirty = true;
  }

  /**
   * Raf belgeleri değişince (yeniden adlandırma, sayımda bekleyen okutma) yalnız raf kodu gerçekten değişen
   * kitaplar yeniden dizinlenir. Eskiden her raf değişiminde bütün dizin baştan kuruluyordu (sayımda her
   * okutmada ~150 ms). Dönen sayı: yeniden dizinlenen kitap.
   */
  reindexShelves() {
    let n = 0;
    for (const b of this.books.values()) {
      const code = this.shelfCode(b);
      if (this.shelfOf.get(b.id) === code) continue;
      const doc = this.toDoc(b);
      this.ms.discard(b.id);
      this.trackTokens(doc);
      this.ms.add(doc);
      n++;
    }
    return n;
  }

  /** Kuyruktaki açıklamaları dizine ekler; `budgetMs` verilirse süre dolunca durur. Kalan sayıyı döner. */
  buildDescriptions(budgetMs = Infinity) {
    const start = performance.now();
    for (const [id, description] of this.descQueue) {
      this.descQueue.delete(id);
      if (this.desc.has(id)) this.desc.discard(id);
      this.desc.add({ id, description });
      if (performance.now() - start >= budgetMs) break;
    }
    return this.descQueue.size;
  }

  get pendingDescriptions() {
    return this.descQueue.size;
  }

  ids() {
    return [...this.books.keys()];
  }

  get size() {
    return this.books.size;
  }

  search(input: string): SearchOutcome {
    const parsed = parseQuery(input);
    const highlightTerms = [...new Set([...parsed.terms, ...parsed.phrases, ...parsed.author, ...parsed.publisher, ...parsed.title].flatMap((t) => this.highlightFor(t)))];

    if (isEmptyQuery(parsed)) {
      return { ids: [...this.books.keys()], scores: new Map(), relaxed: false, parsed, highlightTerms, descriptionOnly: [] };
    }

    // ISBN: birebir (10↔13 çevrilerek). Bulanık ISBN eşleşmesi başka kitabı "var" gösterirdi (H11).
    const onlyTerm = parsed.terms.length === 1 && Object.values(parsed).filter((v) => Array.isArray(v) && v.length).length === 1;
    const isbnQ = onlyTerm && !parsed.shelf && !parsed.tag ? asIsbnQuery(parsed.terms[0]) : null;
    if (isbnQ) {
      const hit = new Set<string>();
      for (const k of isbnQ) for (const id of this.isbns.get(k) ?? []) hit.add(id);
      return { ids: [...hit], scores: new Map([...hit].map((id) => [id, 1])), relaxed: false, parsed, highlightTerms: [], descriptionOnly: [] };
    }

    const groups: Query[] = [];
    // Serbest kelimeler tek metin olarak işlenir: yan yana kelimeler birleşik yazım olarak da denenir.
    const free = this.termQuery(parsed.terms.join(' '));
    if (free) groups.push(free);
    for (const t of parsed.phrases) {
      const q = this.termQuery(t);
      if (q) groups.push(q);
    }
    for (const t of parsed.author) { const q = this.termQuery(t, ['author']); if (q) groups.push(q); }
    for (const t of parsed.publisher) { const q = this.termQuery(t, ['publisher']); if (q) groups.push(q); }
    for (const t of parsed.title) { const q = this.termQuery(t, ['title']); if (q) groups.push(q); }

    let results: SearchResult[];
    let relaxed = false;
    if (groups.length) {
      results = this.ms.search({ queries: groups, combineWith: 'AND' });
      if (!results.length) {
        // Gevşetme: her kelime ayrı ayrı, VEYA ile; en çok kelimesi tutan en üstte.
        const loose: Query[] = groups.filter((g) => g !== free);
        for (const t of parsed.terms) {
          const q = this.termQuery(t);
          if (q) loose.push(q);
        }
        results = this.ms.search({ queries: loose, combineWith: 'OR' });
        relaxed = results.length > 0;
      }
    } else {
      results = [...this.books.keys()].map((id) => ({ id, score: 1, terms: [], queryTerms: [], match: {} }));
    }

    // İfade, hariç tutma, raf, etiket son süzgeçleri
    const phraseToks = parsed.phrases.map((p) => phraseTokens(p).join(' ')).filter(Boolean);
    const excl = parsed.excludes.flatMap((e) => phraseTokens(e));
    // Rakam dışlaması birebir ("-19" 1985'i dışlamasın), kelime dışlaması önekle.
    const excluded = (toks: string[], e: string) => toks.some((t) => (/^\d+$/.test(e) ? t === e : t.startsWith(e)));
    const exclBy = parsed.excludeBy.map((x) => ({ ...x, toks: phraseTokens(x.value) })).filter((x) => x.toks.length);
    const tag = parsed.tag ? fold(parsed.tag) : null;
    results = results.filter((r) => {
      const id = String(r.id);
      const n = this.norm.get(id);
      const b = this.books.get(id);
      if (!n || !b) return false;
      if (phraseToks.length && !phraseToks.every((p) => n.phrase.includes(` ${p} `) || n.phrase.includes(` ${p}`))) return false;
      if (excl.length && excl.some((e) => excluded(n.ptokens, e))) return false;
      if (parsed.shelf && !shelfMatches(this.shelfCode(b), parsed.shelf)) return false;
      if (tag && !b.tags.some((t) => fold(t).startsWith(tag))) return false;
      for (const x of exclBy) {
        if (x.field === 'shelf') {
          if (shelfMatches(this.shelfCode(b), x.value)) return false;
          continue;
        }
        const text = x.field === 'tag' ? b.tags.join(' ') : b[x.field];
        const toks = phraseTokens(text);
        if (x.toks.every((e) => excluded(toks, e))) return false;
      }
      return true;
    });

    // Sonradan skor artırma (SEARCH.md §6)
    const qn = [...parsed.terms, ...parsed.phrases].flatMap((t) => tokenize(t).flatMap(expandTerm)).join(' ');
    const first = qn.split(' ')[0];
    const scores = new Map<string, number>();
    for (const r of results) {
      const n = this.norm.get(String(r.id))!;
      let s = r.score;
      if (qn) {
        if (n.title === qn || n.author === qn) s *= 5;
        else if (` ${n.title} `.includes(` ${qn} `) || ` ${n.author} `.includes(` ${qn} `)) s *= 3;
        if (first && n.title.startsWith(first)) s *= 1.3;
      }
      scores.set(String(r.id), s);
    }
    const ids = results.map((r) => String(r.id)).sort((a, b) => scores.get(b)! - scores.get(a)!);

    // Açıklamada geçenler (ayrı bölüm)
    let descriptionOnly: string[] = [];
    const descTerms = [...parsed.terms, ...parsed.phrases].join(' ').trim();
    if (descTerms && !parsed.author.length && !parsed.publisher.length && !parsed.title.length) {
      const inMain = new Set(ids);
      this.buildDescriptions(); // kuyrukta kalan varsa önce tamamla: sonuç asla eksik olmaz
      descriptionOnly = this.desc.search(descTerms).map((r) => String(r.id)).filter((id) => !inMain.has(id));
    }
    return { ids, scores, relaxed, parsed, highlightTerms, descriptionOnly };
  }

  /** Temel doğruluk kümesi (SEARCH.md §9 truth): her terim ad/yazar/yayınevi belirteçlerinden birinin başında. */
  truth(input: string): string[] {
    const terms = tokenize(input).flatMap(expandTerm);
    const out: string[] = [];
    for (const [id, n] of this.norm) if (terms.every((t) => n.tokens.some((tok) => tok.startsWith(t)))) out.push(id);
    return out;
  }
}
