'use client';
// Genel koleksiyon deposu: bir Firestore koleksiyonunu dinler, belgeleri dönüştürüp bellekte tutar.
// useSyncExternalStore tabanlı, ek bağımlılık yok (ARCHITECTURE.md §5).
import { useEffect, useSyncExternalStore } from 'react';
import { getBackend } from '@/lib/backend';
import type { Backend, CollectionName, RawChange, RawSnapshot } from '@/lib/backend/types';

/** Koleksiyonun okunduğu kaynak. Varsayılan: koleksiyonun kendisi. (Ziyaretçi kitapları: herkese açık kopya.) */
export type Source = (backend: Backend, onSnap: (s: RawSnapshot) => void, onError: (e: Error) => void) => () => void;

/**
 * Arka uca (Firebase SDK'sına) gerek duymayan kaynak: ziyaretçi kataloğu CDN'den gelir (Paket C,
 * lib/books/cdn-source.ts). Bu kaynakla açılan depo `getBackend()`'i hiç çağırmaz; SDK paketi inmez.
 */
export type DirectSource = { direct: (onSnap: (s: RawSnapshot) => void, onError: (e: Error) => void) => () => void };

export type SyncStatus = {
  phase: 'idle' | 'loading' | 'ready' | 'error';
  fromCache: boolean;
  hasPendingWrites: boolean;
  lastSyncedAt: number | null;
  error: string | null;
  /** Firestore hata kodu (ör. permission-denied); arayüz mesajı buna göre seçer. */
  errorCode?: string | null;
};

export const INITIAL_STATUS: SyncStatus = {
  phase: 'idle',
  fromCache: false,
  hasPendingWrites: false,
  lastSyncedAt: null,
  error: null,
};

type State<T> = { map: Map<string, T>; list: T[]; status: SyncStatus };

export function createCollectionStore<T>(
  col: CollectionName,
  convert: (id: string, data: Record<string, unknown> | undefined) => T,
  sort: (a: T, b: T) => number,
) {
  let state: State<T> = { map: new Map(), list: [], status: INITIAL_STATUS };
  // Ham belgeler: çöp kutusuna tam kopya ve bilinmeyen alanların korunması için.
  const raws = new Map<string, Record<string, unknown>>();
  const listeners = new Set<() => void>();
  const changeListeners = new Set<(changes: RawChange[], map: Map<string, T>) => void>();
  let unsub: (() => void) | null = null;
  let generation = 0;
  let running = false;
  let refs = 0;
  let source: Source | DirectSource | null = null;
  // restart() sonrası ilk anlık görüntü koleksiyonun tamamıdır: eldeki haritayla uzlaştırılır (H23).
  let reconcile = false;

  const emit = (next: State<T>) => {
    state = next;
    for (const l of listeners) l();
  };

  function start() {
    if (running) return;
    running = true;
    const gen = ++generation;
    emit({ ...state, status: { ...state.status, phase: 'loading', error: null, errorCode: null } });
    const onSnap = (snap: RawSnapshot) => {
      if (gen !== generation) return;
      let map = state.map;
      let changes = snap.changes;
      if (reconcile) {
        reconcile = false;
        // Yeni dinleyicinin ilk görüntüsünde her belge 'added' gelir. Zaten bildiğimiz belgeler
        // 'modified' sayılır (arama indeksi iki kez eklemesin), görüntüde olmayanlar 'removed'.
        const seen = new Set(changes.map((c) => c.id));
        changes = [
          ...[...map.keys()].filter((id) => !seen.has(id)).map((id) => ({ type: 'removed' as const, id })),
          ...changes.map((c) => (c.type === 'added' && map.has(c.id) ? { ...c, type: 'modified' as const } : c)),
        ];
      }
      if (changes.length) {
        map = new Map(map);
        for (const c of changes) {
          if (c.type === 'removed') {
            map.delete(c.id);
            raws.delete(c.id);
          } else {
            map.set(c.id, convert(c.id, c.data));
            if (c.data) raws.set(c.id, c.data);
          }
        }
        for (const l of changeListeners) l(changes, map);
      }
      emit({
        map,
        list: map === state.map ? state.list : [...map.values()].sort(sort),
        status: {
          phase: 'ready',
          fromCache: snap.fromCache,
          hasPendingWrites: snap.hasPendingWrites,
          lastSyncedAt: snap.fromCache ? state.status.lastSyncedAt : Date.now(),
          error: null,
          errorCode: null,
        },
      });
    };
    const onError = (err: Error) => {
      if (gen !== generation) return;
      emit({ ...state, status: { ...state.status, phase: 'error', error: err.message, errorCode: (err as { code?: string }).code ?? null } });
    };
    if (source && typeof source === 'object') {
      unsub = source.direct(onSnap, onError);
      return;
    }
    const subscribe: Source = source ?? ((b, snap, error) => b.subscribe(col, snap, error));
    void getBackend().then((backend) => {
      if (gen !== generation) return;
      unsub = subscribe(backend, onSnap, onError);
    });
  }

  /** Dinleyiciyi yeniden kurar ama eldeki veriyi boşaltmaz: "Tekrar dene" katalogu bir an bile silmez (H23). */
  function restart() {
    if (!running) return start();
    generation++;
    unsub?.();
    unsub = null;
    running = false;
    reconcile = state.map.size > 0;
    start();
  }

  function stop() {
    reconcile = false;
    running = false;
    generation++;
    unsub?.();
    unsub = null;
    const removed = [...state.map.keys()].map((id) => ({ type: 'removed' as const, id }));
    raws.clear();
    emit({ map: new Map(), list: [], status: INITIAL_STATUS });
    if (removed.length) for (const l of changeListeners) l(removed, state.map);
  }

  // Sayaç dinleyiciyi kendisi açtıysa kapatır; başka yerden açılmış (startLibrary) bir dinleyiciye dokunmaz.
  let refStarted = false;
  function retain() {
    refs++;
    if (!running) {
      start();
      refStarted = true;
    }
    let done = false;
    return () => {
      if (done) return;
      done = true;
      refs--;
      if (refs === 0 && refStarted) {
        refStarted = false;
        stop();
      }
    };
  }

  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  const getList = () => state.list;
  const getMap = () => state.map;
  const getStatus = () => state.status;
  const EMPTY: T[] = [];
  const EMPTY_MAP = new Map<string, T>();

  return {
    start,
    stop,
    restart,
    /** Kaynağı değiştirir (durdurulmuşken çağrılır; bir sonraki start() bunu kullanır). */
    setSource(next: Source | DirectSource | null) {
      source = next;
    },
    /** Her durum/veri değişiminde çağrılır. */
    subscribeStatus: subscribe,
    get: (id: string) => state.map.get(id),
    raw: (id: string) => raws.get(id),
    all: () => state.list,
    map: () => state.map,
    status: () => state.status,
    onChanges(fn: (changes: RawChange[], map: Map<string, T>) => void) {
      changeListeners.add(fn);
      return () => {
        changeListeners.delete(fn);
      };
    },
    useList: () => useSyncExternalStore(subscribe, getList, () => EMPTY),
    useMap: () => useSyncExternalStore(subscribe, getMap, () => EMPTY_MAP),
    useStatus: () => useSyncExternalStore(subscribe, getStatus, () => INITIAL_STATUS),
    /** Ham belgeler (kimlik → veri). Yedek için. */
    rawEntries: () => [...state.map.keys()].flatMap((id) => (raws.has(id) ? [[id, raws.get(id)!] as const] : [])),
    /** Dinleyiciyi geçici olarak açık tutar (sayaçlı). Dönen işlev bırakır; son bırakan dinleyiciyi kapatır.
     * useLive ile aynı sayacı kullanır: biri bırakınca öteki açık kalır. */
    retain,
    /** Sadece bileşen açıkken dinler (ör. çöp kutusu). `enabled: false` iken dinlemez (ör. ziyaretçi). */
    useLive(enabled = true) {
      useEffect(() => {
        if (!enabled) return;
        return retain();
      }, [enabled]);
    },
  };
}

export type CollectionStore<T> = ReturnType<typeof createCollectionStore<T>>;
