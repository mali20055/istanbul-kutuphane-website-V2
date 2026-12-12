'use client';
// Herkese açık kopyanın iki ucu (K-26):
//  1) publicBooksSource: ziyaretçinin kitap deposu, parça belgelerini kitap kitap değişikliklere açar.
//  2) Yayımcı: sahip oturumdayken `books`'tan hesaplanan kopyayı yayımlanmış parçalarla karşılaştırır,
//     yalnız değişen parçaları yazar. Kitap yazmalarının hiçbiri bu yüzden ayrıca kopya yazmaz: ekleme,
//     düzenleme, sayım, çöp kutusu, toplu işler, hatta Faz 3 script'leri de sahip bir sonraki girişinde yansır.
//     `books`'a asla yazmaz.
import { useSyncExternalStore } from 'react';
import { getBackend } from '@/lib/backend';
import type { RawChange } from '@/lib/backend/types';
import type { Source } from '@/lib/store/collection';
import { booksStore } from './store';
import { PUBLIC_COLLECTION, buildChunks, canonical, chunkIds, chunkItems } from './public';

export const publicBooksSource: Source = (backend, onSnap, onError) => {
  const members = new Map<string, Set<string>>(); // parça → kitap kimlikleri
  return backend.subscribe(
    PUBLIC_COLLECTION,
    (snap) => {
      const changes: RawChange[] = [];
      for (const c of snap.changes) {
        const before = members.get(c.id) ?? new Set<string>();
        const items = c.type === 'removed' ? {} : chunkItems(c.data);
        const now = new Set(Object.keys(items));
        for (const id of before) if (!now.has(id)) changes.push({ type: 'removed', id });
        for (const id of now) changes.push({ type: before.has(id) ? 'modified' : 'added', id, data: items[id] });
        if (now.size) members.set(c.id, now);
        else members.delete(c.id);
      }
      onSnap({ changes, fromCache: snap.fromCache, hasPendingWrites: snap.hasPendingWrites });
    },
    onError,
  );
};

// ---------------------------------------------------------------- yayımcı (yalnız sahip)

export type PublishState = {
  phase: 'off' | 'waiting' | 'synced' | 'publishing' | 'held' | 'error';
  /** Yayımlanmış kopyadaki kitap sayısı (bilinmiyorsa null). */
  published: number | null;
  lastPublishedAt: number | null;
  error: string | null;
};

const OFF: PublishState = { phase: 'off', published: null, lastPublishedAt: null, error: null };
let state: PublishState = OFF;
const listeners = new Set<() => void>();
const set = (patch: Partial<PublishState>) => {
  state = { ...state, ...patch };
  for (const l of listeners) l();
};

const published = new Map<string, string>(); // parça → canonical(items)
let publishedCount = new Map<string, number>();
let publicReady = false;
let unsubPublic: (() => void) | null = null;
let unsubBooks: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let running = false;
let force = false;

/** Büyük düşüşte yayımlamayı durdur: yarım yüklenmiş bir depo kopyayı boşaltmasın. */
const DROP_GUARD = 0.9;

function schedule(ms = 2500) {
  if (!running) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void reconcile(), ms);
}

async function reconcile() {
  timer = null;
  if (!running) return;
  const st = booksStore.status();
  if (st.phase !== 'ready' || st.fromCache || st.hasPendingWrites || !publicReady) return set({ phase: 'waiting' });
  if (typeof navigator !== 'undefined' && !navigator.onLine) return set({ phase: 'waiting' });

  const books = booksStore.all();
  const entries: [string, Record<string, unknown>][] = books.map((b) => [b.id, booksStore.raw(b.id) ?? {}]);
  const chunks = buildChunks(entries);
  const total = entries.length;
  const before = [...publishedCount.values()].reduce((a, b) => a + b, 0);
  if (!force && before > 50 && total < before * DROP_GUARD) {
    return set({ phase: 'held', published: before, error: `Kitap sayısı ${before} → ${total}: büyük düşüş, kopya güncellenmedi.` });
  }
  force = false;

  const ops = chunkIds()
    .filter((id) => published.get(id) !== canonical(chunks[id]))
    .map((id) => ({
      kind: 'set' as const,
      col: PUBLIC_COLLECTION,
      id,
      data: { items: chunks[id], count: Object.keys(chunks[id]).length },
      merge: false,
    }));
  if (!ops.length) return set({ phase: 'synced', published: total, error: null });

  set({ phase: 'publishing' });
  try {
    const backend = await getBackend();
    await backend.commit(ops);
    // Yayımlanan parçaları hemen kaydet: anlık görüntü gelmeden ikinci bir tur aynı şeyi yazmasın.
    for (const op of ops) published.set(op.id, canonical(chunks[op.id]));
    set({ phase: 'synced', published: total, lastPublishedAt: Date.now(), error: null });
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    set({
      phase: 'error',
      error:
        code === 'permission-denied'
          ? 'Firestore kuralları herkese açık kopyaya yazmaya izin vermiyor. Yeni kuralları yayınlayın (firestore.rules).'
          : 'Herkese açık kopya güncellenemedi; bağlantı gelince yeniden denenecek.',
    });
    schedule(60_000);
  }
}

export function startPublisher() {
  if (running) return;
  running = true;
  publicReady = false;
  published.clear();
  publishedCount = new Map();
  set({ phase: 'waiting', error: null });
  unsubBooks = booksStore.onChanges(() => schedule());
  const unsubStatus = (() => {
    // Durum değişince (önbellekten sunucuya geçiş, bekleyen yazmanın bitmesi) yeniden dene.
    let last = '';
    return booksStore.subscribeStatus(() => {
      const s = booksStore.status();
      const key = `${s.phase}${s.fromCache}${s.hasPendingWrites}`;
      if (key !== last) {
        last = key;
        schedule(1500);
      }
    });
  })();
  void getBackend().then((backend) => {
    if (!running) return;
    const unsub = backend.subscribe(
      PUBLIC_COLLECTION,
      (snap) => {
        for (const c of snap.changes) {
          if (c.type === 'removed') {
            published.delete(c.id);
            publishedCount.delete(c.id);
          } else {
            const items = chunkItems(c.data);
            published.set(c.id, canonical(items));
            publishedCount.set(c.id, Object.keys(items).length);
          }
        }
        if (!snap.fromCache) publicReady = true;
        schedule(1500);
      },
      (err) => {
        // Kurallar yayınlanmadan önce okunamaz: yine de yazmayı dene (yazma da reddedilirse hata görünür).
        console.warn('[herkese açık kopya] okunamadı', err.message);
        publicReady = true;
        schedule(1500);
      },
    );
    unsubPublic = () => {
      unsub();
      unsubStatus();
    };
  });
  if (typeof window !== 'undefined') window.addEventListener('online', onOnline);
}

const onOnline = () => schedule(1000);

export function stopPublisher() {
  running = false;
  if (timer) clearTimeout(timer);
  timer = null;
  unsubPublic?.();
  unsubBooks?.();
  unsubPublic = unsubBooks = null;
  if (typeof window !== 'undefined') window.removeEventListener('online', onOnline);
  state = OFF;
  for (const l of listeners) l();
}

/** Panelden "Şimdi eşitle": düşüş korumasını bir kez atlar. */
export function publishNow() {
  force = true;
  schedule(0);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const usePublishState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => OFF,
  );
