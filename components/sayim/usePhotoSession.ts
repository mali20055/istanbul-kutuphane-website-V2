'use client';
// Fotoğrafla sayım: oturum durumu + arka planda okuma kuyruğu. Durumun asıl sahibi `ref` (IndexedDB'ye her
// değişiklikte yazılır); React durumu ekran içindir. Okuma en çok 3 paralel; bağlantı yokken bekler, gelince sürer.
import { useCallback, useEffect, useRef, useState } from 'react';
import { readPhotos, ReadError, READ_ERROR_TEXT, type Prepared } from '@/lib/kunye/client';
import { clearShelf, deletePhoto, listPhotos, newPhotoId, putPhoto, type PhotoItem } from '@/lib/sayim/photo-session';

const CONCURRENCY = 3;
const MAX_TRIES = 5;
const backoff = (tries: number) => Math.min(60_000, 2000 * 2 ** tries) * (0.8 + Math.random() * 0.4);

export type Halt = null | { kind: 'yapilandirma' | 'yetki'; text: string };

function useOnline() {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

export function usePhotoSession(shelf: string) {
  const ref = useRef<PhotoItem[]>([]);
  const [items, setItems] = useState<PhotoItem[] | null>(null);
  const [storeError, setStoreError] = useState(false);
  const [halt, setHalt] = useState<Halt>(null);
  const [tick, setTick] = useState(0);
  const online = useOnline();
  const inflight = useRef(new Map<string, AbortController>());
  const alive = useRef(true);

  const commit = useCallback((next: PhotoItem[]) => {
    ref.current = [...next].sort((a, b) => a.pos - b.pos || a.at - b.at);
    if (alive.current) setItems(ref.current);
  }, []);

  const persist = useCallback((it: PhotoItem) => {
    putPhoto(it).catch(() => alive.current && setStoreError(true));
  }, []);

  /** Tek öğeyi günceller (ref üzerinden: eşzamanlı okumalar birbirinin sonucunu ezmez). */
  const update = useCallback(
    (id: string, patch: Partial<PhotoItem>) => {
      const cur = ref.current.find((x) => x.id === id);
      if (!cur) return;
      const it = { ...cur, ...patch };
      commit(ref.current.map((x) => (x.id === id ? it : x)));
      persist(it);
    },
    [commit, persist],
  );

  useEffect(() => {
    alive.current = true;
    let cancelled = false;
    listPhotos(shelf)
      .then((list) => {
        if (cancelled) return;
        // Sayfa okuma sürerken kapandıysa yarım kalanlar yeniden sıraya
        const fixed = list.map((x) => (x.status === 'okunuyor' ? { ...x, status: 'bekliyor' as const, nextAt: 0 } : x));
        commit(fixed);
      })
      .catch(() => {
        if (cancelled) return;
        setStoreError(true);
        commit([]);
      });
    const flights = inflight.current;
    return () => {
      cancelled = true;
      alive.current = false;
      for (const ac of flights.values()) ac.abort();
      flights.clear();
    };
  }, [shelf, commit]);

  const start = useCallback(
    (it: PhotoItem) => {
      const ac = new AbortController();
      inflight.current.set(it.id, ac);
      update(it.id, { status: 'okunuyor', error: null });
      const t0 = performance.now();
      readPhotos(it.shots, { signal: ac.signal })
        .then((read) => update(it.id, { status: 'okundu', read, error: null, readMs: Math.round(performance.now() - t0) }))
        .catch((e: unknown) => {
          if (ac.signal.aborted) return;
          const re = e instanceof ReadError ? e : new ReadError('sunucu', READ_ERROR_TEXT.sunucu);
          if (re.kind === 'yapilandirma' || re.kind === 'yetki') {
            setHalt({ kind: re.kind, text: re.message });
            update(it.id, { status: 'bekliyor', error: re.message, nextAt: 0 });
            return;
          }
          const tries = it.tries + 1;
          if (re.retryable && tries < MAX_TRIES) update(it.id, { status: 'bekliyor', tries, error: re.message, nextAt: Date.now() + (re.kind === 'ag' ? 0 : backoff(tries)) });
          else update(it.id, { status: 'hata', tries, error: re.retryable ? 'Birkaç denemede okunamadı.' : re.message });
        })
        .finally(() => {
          inflight.current.delete(it.id);
          if (alive.current) setTick((n) => n + 1);
        });
    },
    [update],
  );

  // Kuyruk: sıradaki fotoğrafları başlat; bekleme süresi dolanlar için zamanlayıcı kur
  useEffect(() => {
    if (!items || halt || !online) return;
    const now = Date.now();
    let free = CONCURRENCY - inflight.current.size;
    let wake = Infinity;
    for (const it of items) {
      if (it.status !== 'bekliyor' || inflight.current.has(it.id)) continue;
      if (it.nextAt > now) {
        wake = Math.min(wake, it.nextAt);
        continue;
      }
      if (free <= 0) break;
      free--;
      start(it);
    }
    if (wake === Infinity) return;
    const t = window.setTimeout(() => setTick((n) => n + 1), Math.max(250, wake - now));
    return () => window.clearTimeout(t);
  }, [items, halt, online, tick, start]);

  /** Yeni çekilen kitap(lar): sıraları sona eklenir. `firstPos`: rafta sıradaki boş numara. */
  const add = useCallback(
    (photos: Prepared[], firstPos: number) => {
      let pos = Math.max(firstPos, ...ref.current.map((x) => x.pos + 1));
      const fresh = photos.map<PhotoItem>((p) => ({
        id: newPhotoId(),
        shelf,
        pos: pos++,
        at: Date.now(),
        shots: [p.send],
        thumb: p.thumb,
        status: 'bekliyor',
        read: null,
        error: null,
        tries: 0,
        nextAt: 0,
        choice: null,
        isbnPick: null,
        savedBook: null,
        barcode: null,
      }));
      commit([...ref.current, ...fresh]);
      fresh.forEach(persist);
      return fresh.map((f) => f.id);
    },
    [shelf, commit, persist],
  );

  /** Aynı kitaba bir kare daha (künye başka sayfadaysa): yeniden okunur. */
  const addShot = useCallback(
    (id: string, p: Prepared) => {
      const cur = ref.current.find((x) => x.id === id);
      if (!cur || cur.shots.length >= 3 || cur.savedBook) return false;
      inflight.current.get(id)?.abort();
      update(id, { shots: [...cur.shots, p.send], status: 'bekliyor', read: null, error: null, tries: 0, nextAt: 0, choice: null });
      return true;
    },
    [update],
  );

  const remove = useCallback(
    (id: string) => {
      inflight.current.get(id)?.abort();
      commit(ref.current.filter((x) => x.id !== id));
      deletePhoto(id).catch(() => {});
    },
    [commit],
  );

  /** Komşusuyla yer değiştirir (yanlış sırayla çekilen kitap). Kaydedilmiş olanlar yerinde kalır. */
  const move = useCallback(
    (id: string, dir: -1 | 1) => {
      const list = ref.current;
      const i = list.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length || list[i].savedBook || list[j].savedBook) return;
      const a = { ...list[i], pos: list[j].pos };
      const b = { ...list[j], pos: list[i].pos };
      commit(list.map((x) => (x.id === a.id ? a : x.id === b.id ? b : x)));
      persist(a);
      persist(b);
    },
    [commit, persist],
  );

  /**
   * Kitabın barkodundan okunan ISBN'i fotoğrafa bağlar (K-55); `null` kaldırır. Önceki ISBN seçimi sıfırlanır (barkod
   * künyeyle farklıysa yeniden sorulur). Kaydedilmiş fotoğrafa bağlanmaz.
   */
  const setBarcode = useCallback(
    (id: string, isbn: string | null) => {
      const cur = ref.current.find((x) => x.id === id);
      if (!cur || cur.savedBook) return false;
      update(id, { barcode: isbn, isbnPick: null });
      return true;
    },
    [update],
  );

  const retry = useCallback((id: string) => update(id, { status: 'bekliyor', tries: 0, nextAt: 0, error: null }), [update]);

  const resume = useCallback(() => {
    setHalt(null);
    for (const it of ref.current) if (it.status === 'bekliyor') update(it.id, { nextAt: 0 });
  }, [update]);

  const clear = useCallback(async () => {
    for (const ac of inflight.current.values()) ac.abort();
    inflight.current.clear();
    commit([]);
    await clearShelf(shelf).catch(() => {});
  }, [shelf, commit]);

  return { items, online, halt, storeError, add, addShot, remove, move, retry, resume, update, setBarcode, clear, current: () => ref.current };
}
