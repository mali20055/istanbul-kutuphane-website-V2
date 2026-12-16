// Fotoğrafla sayım denemesi (K-53): evdeki kitaplarla, kütüphane verisine HİÇ yazmadan.
//
// - Deneme rafı gerçek bir raf değildir (`DEMO_SHELF`); kimliği hiçbir Firestore rafıyla çakışmaz.
// - "Evdeki kitaplarım": kullanıcının elle yazdığı ya da künyeden eklediği kayıtlar, yalnız bu cihazda (localStorage).
// - Denemede "Kaydet": deneme kitaplarına sıra ve ISBN yazılır (yine yalnız bu cihazda); katalogdaki gerçek
//   kitaplar için yalnız "gerçekte şu yazılacaktı" notu tutulur, kayda dokunulmaz.
//
// Bu dosya veri katmanını (@/lib/backend, kitap deposu, sayım yazmaları) İÇE AKTARMAZ; deneme hiçbir koşulda
// kitaplığa yazamaz. tests/unit/photo-demo.test.ts bunu dosya düzeyinde de denetler.
import { toBook, type Book } from '@/lib/books/schema';
import type { Shelf } from '@/lib/shelves/schema';
import { checkIsbn } from '@/lib/isbn';

export const DEMO_SHELF_ID = '__deneme__';
export const DEMO_SHELF: Shelf = { id: DEMO_SHELF_ID, code: 'DENEME', hallId: '', label: 'Deneme rafı', note: '', order: 0, updatedAt: null, pending: [] };

const ID_PREFIX = 'deneme-';
export const isDemoId = (id: string) => id.startsWith(ID_PREFIX);

export type DemoBook = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  year: number | null;
  /** Elle (ya da künyeden ekleme penceresinde) yazılan ISBN, 13 haneli. */
  isbn: string;
  /** Denemede "Kaydet" ile yazılan ISBN; sıfırlayınca silinir. */
  savedIsbn: string;
  /** Deneme rafındaki sıra (kaydedilince ya da künyeden eklenince). */
  pos: number | null;
  source: 'elle' | 'kunye';
  at: number;
};

/** Katalogdaki gerçek kitap için denemede "gerçekte yazılacaktı" notu. Kayda dokunulmaz. */
export type DemoResult = { pos: number; isbn: string | null };

/** Son deneme kaydının geri alma bilgisi. */
export type DemoLast = {
  at: number;
  /** Kaydedilen fotoğraflar (geri alınınca yeniden "hazır" olurlar). */
  items: string[];
  /** Deneme kitaplarının kayıttan önceki sırası ve ISBN'i. */
  prev: { id: string; pos: number | null; savedIsbn: string }[];
  /** Bu kayıtta not alınan katalog kitapları. */
  results: string[];
};

export type DemoState = { v: 1; books: DemoBook[]; results: Record<string, DemoResult>; last: DemoLast | null; catalog: boolean };

export const EMPTY_DEMO: DemoState = { v: 1, books: [], results: {}, last: null, catalog: true };

export type DemoBookInput = { title: string; author?: string; publisher?: string; year?: number | string | null; isbn?: string };
export type DemoPlace = { bookId: string; pos: number; isbn: string | null };

const clean = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

function yearOf(v: DemoBookInput['year']): number | null {
  const n = typeof v === 'number' ? v : Number(clean(v ?? ''));
  return Number.isInteger(n) && n >= 1450 && n <= new Date().getFullYear() + 1 ? n : null;
}

/** Yazılan ISBN: geçerliyse 13 haneli, değilse boş (deneme listesine yanlış ISBN girmesin). */
export function demoIsbn(raw: string | undefined): string {
  const c = checkIsbn(raw ?? '');
  return c.ok ? c.isbn : '';
}

const newId = () => `${ID_PREFIX}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Deneme kitapları, katalog kitaplarıyla aynı biçimde (eşleştirme, kapak ve satırlar aynı kodu kullanır). */
export function demoBooks(state: DemoState): Book[] {
  return state.books.map((b) => {
    const book = toBook(b.id, {
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      year: b.year,
      isbn: b.isbn || b.savedIsbn,
      location: b.pos != null ? DEMO_SHELF_ID : '',
      shelfPos: b.pos,
    }).book;
    return { ...book, createdAt: b.at };
  });
}

export function addDemoBook(state: DemoState, input: DemoBookInput, opts: { source: 'elle' | 'kunye'; pos?: number | null } = { source: 'elle' }): { state: DemoState; id: string | null } {
  const title = clean(input.title);
  if (!title) return { state, id: null };
  const book: DemoBook = {
    id: newId(),
    title,
    author: clean(input.author),
    publisher: clean(input.publisher),
    year: yearOf(input.year),
    isbn: demoIsbn(input.isbn),
    savedIsbn: '',
    pos: opts.pos ?? null,
    source: opts.source,
    at: Date.now(),
  };
  return { state: { ...state, books: [...state.books, book] }, id: book.id };
}

export function removeDemoBook(state: DemoState, id: string): DemoState {
  return { ...state, books: state.books.filter((b) => b.id !== id) };
}

/** Deneme rafında sıradaki boş numara: kaydedilmiş deneme kitapları ve katalog notları içinde en büyük + 1. */
export function demoNextPos(state: DemoState): number {
  let max = 0;
  for (const b of state.books) if (b.pos != null && b.pos > max) max = b.pos;
  for (const r of Object.values(state.results)) if (r.pos > max) max = r.pos;
  return max + 1;
}

/**
 * Denemede "Kaydet": deneme kitaplarına sıra ve (eksikse) ISBN yazılır; katalog kitapları için yalnız not tutulur.
 * Gerçek kayıttaki gibi bir kitap iki kez seçilemez.
 */
export function demoSave(state: DemoState, plan: DemoPlace[], photoIds: string[]): DemoState {
  const seen = new Set<string>();
  for (const p of plan) {
    if (seen.has(p.bookId)) throw new Error('Aynı kitap iki kez seçilmiş');
    seen.add(p.bookId);
  }
  const byId = new Map(plan.map((p) => [p.bookId, p]));
  const prev: DemoLast['prev'] = [];
  const books = state.books.map((b) => {
    const p = byId.get(b.id);
    if (!p) return b;
    prev.push({ id: b.id, pos: b.pos, savedIsbn: b.savedIsbn });
    return { ...b, pos: p.pos, savedIsbn: p.isbn && !b.isbn ? p.isbn : b.savedIsbn };
  });
  const results = { ...state.results };
  const noted: string[] = [];
  for (const p of plan) {
    if (isDemoId(p.bookId)) continue;
    results[p.bookId] = { pos: p.pos, isbn: p.isbn };
    noted.push(p.bookId);
  }
  return { ...state, books, results, last: { at: Date.now(), items: photoIds, prev, results: noted } };
}

/** Son deneme kaydını geri alır. */
export function demoUndo(state: DemoState): DemoState {
  const last = state.last;
  if (!last) return state;
  const prev = new Map(last.prev.map((p) => [p.id, p]));
  const books = state.books.map((b) => {
    const p = prev.get(b.id);
    return p ? { ...b, pos: p.pos, savedIsbn: p.savedIsbn } : b;
  });
  const results = { ...state.results };
  for (const id of last.results) delete results[id];
  return { ...state, books, results, last: null };
}

/** Denemeyi baştan başlatır: sıralar, denemede yazılan ISBN'ler ve notlar silinir; evdeki kitaplar listesi kalır. */
export function demoReset(state: DemoState): DemoState {
  return { ...state, books: state.books.map((b) => ({ ...b, pos: null, savedIsbn: '' })), results: {}, last: null };
}

// ------------------------------------------------------------------ bu cihazda saklama

const KEY = 'sayim:deneme:v1';

function isState(v: unknown): v is DemoState {
  if (!v || typeof v !== 'object') return false;
  const s = v as Partial<DemoState>;
  return s.v === 1 && Array.isArray(s.books) && !!s.results && typeof s.results === 'object' && typeof s.catalog === 'boolean';
}

export function loadDemo(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_DEMO;
    const v: unknown = JSON.parse(raw);
    return isState(v) ? v : EMPTY_DEMO;
  } catch {
    return EMPTY_DEMO;
  }
}

export function storeDemo(state: DemoState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
