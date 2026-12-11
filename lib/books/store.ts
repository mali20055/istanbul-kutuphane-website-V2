'use client';
// BooksStore: `books` koleksiyonunun istemcideki tek kopyası (ARCHITECTURE.md §5).
// useSyncExternalStore tabanlı; ek bağımlılık yok. Arama indeksi (Faz 4) `subscribeChanges` ile artımlı beslenecek.
import { useSyncExternalStore } from 'react';
import type { BooksSource, RawChange } from '@/lib/data-source/types';
import { coercionReport, toBook, type Book, type ToBookResult } from './schema';

export type SyncStatus = {
  phase: 'idle' | 'loading' | 'ready' | 'error';
  fromCache: boolean;
  hasPendingWrites: boolean;
  lastSyncedAt: number | null;
  error: string | null;
};

type State = {
  books: Map<string, Book>;
  /** Sabit sıralı dizi (Türkçe ada göre). Sadece değişiklikte yeniden üretilir. */
  list: Book[];
  status: SyncStatus;
};

const collator = new Intl.Collator('tr', { sensitivity: 'base', numeric: true });
const INITIAL_STATUS: SyncStatus = {
  phase: 'idle',
  fromCache: false,
  hasPendingWrites: false,
  lastSyncedAt: null,
  error: null,
};

let state: State = { books: new Map(), list: [], status: INITIAL_STATUS };
const results = new Map<string, ToBookResult>();
const listeners = new Set<() => void>();
const changeListeners = new Set<(changes: RawChange[], books: Map<string, Book>) => void>();
let unsubscribe: (() => void) | null = null;
let reportedOnce = false;

function emit(next: State) {
  state = next;
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function startBooks(source: BooksSource) {
  if (unsubscribe) return;
  emit({ ...state, status: { ...state.status, phase: 'loading', error: null } });
  unsubscribe = source.subscribe(
    (snap) => {
      let books = state.books;
      if (snap.changes.length) {
        books = new Map(books);
        for (const c of snap.changes) {
          if (c.type === 'removed') {
            books.delete(c.id);
            results.delete(c.id);
          } else {
            const r = toBook(c.id, c.data);
            results.set(c.id, r);
            books.set(c.id, r.book);
          }
        }
        for (const l of changeListeners) l(snap.changes, books);
      }
      const list = books === state.books ? state.list : [...books.values()].sort((a, b) => collator.compare(a.title, b.title));
      emit({
        books,
        list,
        status: {
          phase: 'ready',
          fromCache: snap.fromCache,
          hasPendingWrites: snap.hasPendingWrites,
          lastSyncedAt: snap.fromCache ? state.status.lastSyncedAt : Date.now(),
          error: null,
        },
      });
      if (!reportedOnce && !snap.fromCache && process.env.NODE_ENV !== 'production') {
        reportedOnce = true;
        console.info('[toBook] %d kitap · zorlanan alanlar (belge sayısı):', books.size, getCoercionReport());
      }
    },
    (err) => {
      emit({ ...state, status: { ...state.status, phase: 'error', error: err.message } });
    },
  );
}

/** Çıkışta: dinleyiciyi kapatır ve bellekteki her şeyi boşaltır (ARCHITECTURE.md §6). */
export function stopBooks() {
  unsubscribe?.();
  unsubscribe = null;
  results.clear();
  reportedOnce = false;
  emit({ books: new Map(), list: [], status: INITIAL_STATUS });
}

export function onBookChanges(fn: (changes: RawChange[], books: Map<string, Book>) => void) {
  changeListeners.add(fn);
  return () => changeListeners.delete(fn);
}

export function getCoercionReport() {
  return coercionReport(results.values());
}

const getList = () => state.list;
const getStatus = () => state.status;
const getMap = () => state.books;
const EMPTY: Book[] = [];

export function useBooks(): Book[] {
  return useSyncExternalStore(subscribe, getList, () => EMPTY);
}

export function useBook(id: string | null | undefined): Book | undefined {
  const map = useSyncExternalStore(subscribe, getMap, getMap);
  return id ? map.get(id) : undefined;
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, getStatus, () => INITIAL_STATUS);
}
