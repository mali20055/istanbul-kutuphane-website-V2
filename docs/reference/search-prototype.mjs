// İstanbul Kitaplığı — arama motoru REFERANS PROTOTİPİ (Node, ESM)
// Gerçek veride (Temmuz 2026 yedeği, 2.317 kitap) test edildi. Ayrıntı: docs/SEARCH.md
// Çalıştırma: npm i minisearch && books.json (id,title,author,publisher,year,description) yanına koy, node ile içe aktar.
// İçerik: fold/tokenize (önerilen normalizer), MiniSearch yapılandırması, searchNew (önerilen motor),
// searchAndroid (eski uygulamanın basitleştirilmiş emülasyonu, karşılaştırma için), truth (temel doğruluk kümesi).
// TypeScript'e taşırken davranışı koru; altın testler (search-golden-queries.json) geçmeli.

// Prototype: proposed web search engine vs. an emulation of the Android app's staged search.
import MiniSearch from 'minisearch';
import fs from 'node:fs';

const books = JSON.parse(fs.readFileSync(new URL('./books.json', import.meta.url) /* .data/fixtures/books.json */));

// ---------- Proposed normalizer ----------
const MAP = { 'İ': 'i', 'I': 'i', 'ı': 'i', 'Ğ': 'g', 'ğ': 'g', 'Ş': 's', 'ş': 's', 'Ç': 'c', 'ç': 'c', 'Ö': 'o', 'ö': 'o', 'Ü': 'u', 'ü': 'u', 'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u' };
export function fold(s) {
  let out = '';
  for (const ch of String(s ?? '')) out += MAP[ch] ?? ch;
  return out.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16, xvii: 17, xviii: 18, xix: 19, xx: 20, xxi: 21 };
const SYN = { ibb: ['istanbul', 'buyuksehir', 'belediyesi'], yky: ['yapi', 'kredi'], ito: ['istanbul', 'ticaret', 'odasi'] };

// words: split on anything that is not a letter/digit/apostrophe/hyphen, then expand
export function tokenize(text) {
  const f = fold(text);
  const raw = f.split(/[^\p{L}\p{N}'’\-]+/u).filter(Boolean);
  const out = [];
  for (const w of raw) {
    const parts = w.split(/['’\-]+/).filter(Boolean);
    out.push(...parts);
    if (parts.length > 1) out.push(parts.join('')); // istanbul'un -> istanbul, un, istanbulun
  }
  const extra = [];
  for (const t of out) if (ROMAN[t] && t.length > 1) extra.push(String(ROMAN[t]));
  return [...out, ...extra].filter(t => t.length >= 1);
}

const ms = new MiniSearch({
  idField: 'id',
  fields: ['title', 'author', 'publisher', 'description'],
  storeFields: ['title', 'author'],
  tokenize,
  processTerm: t => t, // already folded
  searchOptions: {
    boost: { title: 3, author: 2, publisher: 1, description: 0.2 },
    prefix: t => t.length >= 2,
    fuzzy: t => (t.length >= 5 ? 0.2 : t.length === 4 ? 1 : false),
    combineWith: 'AND',
  },
});
const t0 = performance.now();
ms.addAll(books);
const buildMs = performance.now() - t0;

const byId = new Map(books.map(b => [b.id, b]));
const norm = s => tokenize(s).join(' ');
const titleN = new Map(books.map(b => [b.id, norm(b.title)]));
const authorN = new Map(books.map(b => [b.id, norm(b.author)]));

export function searchNew(q) {
  let terms = tokenize(q);
  terms = terms.flatMap(t => SYN[t] ?? [t]);
  const query = terms.join(' ');
  let res = ms.search(query);
  let relaxed = false;
  if (res.length === 0) { res = ms.search(query, { combineWith: 'OR' }); relaxed = true; }
  const qn = terms.join(' ');
  for (const r of res) {
    const t = titleN.get(r.id), a = authorN.get(r.id);
    if (t === qn || a === qn) r.score *= 5;
    else if ((' ' + t + ' ').includes(' ' + qn + ' ') || (' ' + a + ' ').includes(' ' + qn + ' ')) r.score *= 3;
  }
  res.sort((x, y) => y.score - x.score);
  return { results: res, relaxed };
}

// ---------- Emulation of the Android engine (simplified) ----------
const KMAP = { 'İ': 'i', 'I': 'i', 'Ğ': 'g', 'Ş': 's', 'Ü': 'u', 'Ö': 'o', 'Ç': 'c', 'ı': 'i', 'ğ': 'g', 'ş': 's', 'ü': 'u', 'ö': 'o', 'ç': 'c', "'": '', '’': '', '-': ' ', '_': ' ' };
function kNorm(text) {
  let sb = '';
  for (const ch of String(text)) {
    if (ch in KMAP) sb += KMAP[ch];
    else if (/\p{L}/u.test(ch)) sb += ch.toLowerCase();
    else if (/\d/.test(ch)) sb += ch;
    else if (/\s/.test(ch)) sb += ' ';
    // other punctuation deleted (no space!)
  }
  return sb.trim().replace(/\s+/g, ' ');
}
const kData = books.map(b => ({ id: b.id, t: kNorm(b.title), a: kNorm(b.author), p: kNorm(b.publisher) }));
export function searchAndroid(q) {
  const terms = kNorm(q).split(' ').filter(t => t.length >= 2);
  if (!terms.length) return [];
  const nq = terms.join(' ');
  // Stage 0: exact / phrase
  const phrase = kData.filter(d => d.t === nq || d.a === nq || d.p === nq || (terms.length >= 2 && (d.t.includes(nq) || d.a.includes(nq))));
  if (phrase.length) return phrase.map(d => d.id);
  // Stage 1: FTS prefix AND over tokens of title/author/publisher, LIMIT 50
  const strict = kData.filter(d => {
    const toks = (d.t + ' ' + d.a + ' ' + d.p).split(' ');
    return terms.every(term => toks.some(tok => tok.startsWith(term)));
  }).slice(0, 50);
  if (strict.length) return strict.map(d => d.id);
  // (stem + fuzzy stages omitted) Stage 4: substring AND
  return kData.filter(d => terms.every(term => (d.t + ' ' + d.a + ' ' + d.p).includes(term))).map(d => d.id);
}

// ---------- Ground truth: every query word appears (folded, punctuation-insensitive) ----------
const SYNG = SYN;
export function truth(q) {
  const terms = tokenize(q).flatMap(t => SYNG[t] ?? [t]);
  return books.filter(b => {
    const toks = tokenize(`${b.title} ${b.author} ${b.publisher}`);
    return terms.every(term => toks.some(tok => tok.startsWith(term)));
  }).map(b => b.id);
}

export { books, byId, buildMs };
