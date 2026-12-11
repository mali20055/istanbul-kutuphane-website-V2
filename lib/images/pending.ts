'use client';
// Çevrimdışı kapak kuyruğu (ADD_BOOK.md §7): IndexedDB `pendingCovers`. Uygulama açıkken ve `online` olunca işlenir.
import { openDB, type IDBPDatabase } from 'idb';
import { useSyncExternalStore } from 'react';

type Pending = { id: string; full: Blob; thumb: Blob; color: string; at: number };

let dbp: Promise<IDBPDatabase> | null = null;
function db() {
  dbp ??= openDB('kitaplik', 1, {
    upgrade(d) {
      d.createObjectStore('pendingCovers', { keyPath: 'id' });
    },
  });
  return dbp;
}

let count = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
async function refresh() {
  try {
    count = await (await db()).count('pendingCovers');
  } catch {
    count = 0;
  }
  emit();
}

export async function queueCover(p: Omit<Pending, 'at'>) {
  await (await db()).put('pendingCovers', { ...p, at: Date.now() });
  await refresh();
}

export async function dropCover(id: string) {
  await (await db()).delete('pendingCovers', id);
  await refresh();
}

export async function getPending(id: string): Promise<Pending | undefined> {
  return (await db()).get('pendingCovers', id);
}

let running = false;
/** Kuyruğu işler: yükle → belgeyi güncelle → kuyruktan sil. */
export async function processQueue() {
  if (running || !navigator.onLine) return;
  running = true;
  try {
    const d = await db();
    const all = (await d.getAll('pendingCovers')) as Pending[];
    if (!all.length) return;
    const { getBackend } = await import('@/lib/backend');
    const { setCover } = await import('@/lib/books/mutations');
    const { booksStore } = await import('@/lib/books/store');
    const backend = await getBackend();
    for (const p of all) {
      // Kitap silinmişse (ya da hiç kaydedilmemişse) kuyruktan at.
      if (!booksStore.get(p.id) && booksStore.status().phase === 'ready' && Date.now() - p.at > 60_000) {
        await d.delete('pendingCovers', p.id);
        continue;
      }
      try {
        const up = await backend.uploadCover(p.id, p.full, p.thumb);
        await setCover(p.id, { ...up, coverColor: p.color });
        await d.delete('pendingCovers', p.id);
      } catch (e) {
        console.warn('[kapak kuyruğu] yüklenemedi, sonra denenecek', e);
      }
    }
  } finally {
    running = false;
    await refresh();
  }
}

export function usePendingCount() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      if (listeners.size === 1) void refresh();
      return () => {
        listeners.delete(l);
      };
    },
    () => count,
    () => 0,
  );
}
