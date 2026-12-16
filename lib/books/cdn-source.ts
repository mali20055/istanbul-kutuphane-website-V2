'use client';
// Ziyaretçi kataloğu CDN'den (Paket C). Kitaplar (fiyatsız), salonlar ve raflar `/api/katalog`'dan tek JSON olarak
// gelir; ziyaretçi Firebase SDK'sı indirmez. Üç depo (kitap, salon, raf) aynı isteği paylaşır.
//
// Sıra: tarayıcının Cache Storage'ında son kopya varsa önce o çizilir ("önbellekten"), ağdan gelen yenisi
// değişenleri günceller. Ağ yoksa son kopya kalır; hiç kopya yoksa depo hata gösterir ("Tekrar dene").
// Çevrimiçiyken uç nokta okunamazsa ve elde kopya yoksa `onCatalogFailure` dinleyicisi çağrılır: kitaplık deposu
// ziyaretçiyi eski yola (Firebase SDK, herkese açık kopya) geçirir. Katalog hiçbir zaman yalnız CDN'e bağlı kalmaz.
// Sekme uzun süre açık kalırsa görünür olduğunda (en çok 5 dakikada bir) yeniden sorulur.
// Sahip bu kaynağı kullanmaz (canlı Firestore dinleyicisi, fiyatlı `books`).
import type { RawSnapshot } from '@/lib/backend/types';
import type { DirectSource } from '@/lib/store/collection';
import { CATALOG_URL, diffPart, parseCatalog, type CatalogPart, type CatalogPayload } from './catalog-payload';

/** Sürümsüz: yeni dağıtımda silinmez, çevrimdışı ziyaretçi son kopyayı görür. Yalnız fiyatsız veri içerir. */
const CACHE_NAME = 'kitaplik-katalog';
const STALE_MS = 5 * 60_000;
/** Kenar önbelleği eski kopyayı verip arkada yeniliyorsa (`x-vercel-cache: STALE`) bu kadar sonra bir kez daha sorulur. */
const STALE_RETRY_MS = 4000;

type Sub = { part: CatalogPart; onSnap: (s: RawSnapshot) => void; onError: (e: Error) => void; known: Map<string, Record<string, unknown>> };

const subs = new Set<Sub>();
let current: { data: CatalogPayload; fromCache: boolean } | null = null;
let fetchedAt = 0;
let inflight: Promise<void> | null = null;
let listening = false;
let staleRetry: ReturnType<typeof setTimeout> | null = null;
const failureListeners = new Set<(e: Error) => void>();

/** Uç nokta çevrimiçiyken okunamadı ve elde hiç kopya yok: eski yola dönmek için. Aboneliği bırakan işlevi döner. */
export function onCatalogFailure(cb: (e: Error) => void): () => void {
  failureListeners.add(cb);
  return () => {
    failureListeners.delete(cb);
  };
}

class CatalogError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = 'CatalogError';
  }
}

function deliver(sub: Sub) {
  if (!current) return;
  sub.onSnap({ changes: diffPart(sub.known, current.data[sub.part]), fromCache: current.fromCache, hasPendingWrites: false });
}

function setCurrent(data: CatalogPayload, fromCache: boolean) {
  current = { data, fromCache };
  for (const s of subs) deliver(s);
}

async function readStored(): Promise<CatalogPayload | null> {
  try {
    if (typeof caches === 'undefined') return null;
    const hit = await (await caches.open(CACHE_NAME)).match(CATALOG_URL);
    return hit ? parseCatalog(await hit.json()) : null;
  } catch {
    return null;
  }
}

async function load() {
  if (!current) {
    const stored = await readStored();
    if (stored && !current) setCurrent(stored, true);
  }
  try {
    if (typeof navigator !== 'undefined' && !navigator.onLine) throw new CatalogError('Çevrimdışısın', 'unavailable');
    const res = await fetch(CATALOG_URL, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new CatalogError(`Katalog alınamadı (${res.status})`, 'unavailable');
    const copy = res.clone();
    const data = parseCatalog(await res.json());
    if (!data) throw new CatalogError('Katalog biçimi tanınmadı', 'data-loss');
    fetchedAt = Date.now();
    setCurrent(data, false);
    // Az ziyaret alan sitede kenar önbelleği süresi dolmuş kopyayı anında verip arkada tazeler; yeni kopya birkaç
    // saniyede hazırdır. Bir kez daha sorulur, değişen kitaplar yerine oturur (yalnız bir kez: döngü olmaz).
    if (res.headers.get('x-vercel-cache') === 'STALE' && !staleRetry) {
      staleRetry = setTimeout(() => void refresh(true).finally(() => (staleRetry = null)), STALE_RETRY_MS);
    }
    if (typeof caches !== 'undefined') {
      // Önbelleğe yazma hatası (kota, gizli pencere) katalogu bozmasın
      void caches
        .open(CACHE_NAME)
        .then((c) => c.put(CATALOG_URL, copy))
        .catch(() => {});
    }
  } catch (e) {
    // Elde kopya varsa (önbellekten ya da önceki yükleme) o gösterilmeye devam eder.
    if (current) return;
    const offline = typeof navigator !== 'undefined' && !navigator.onLine;
    const err = e instanceof CatalogError ? e : new CatalogError(offline ? 'Çevrimdışısın' : 'Katalog alınamadı', 'unavailable');
    // Çevrimiçiyken sunucu tarafı sorun (ör. 5xx, biçim): eski yola geçilir, abonelikler kapanır, hata görünmez.
    // Çevrimdışıyken geçilmez: Firebase paketi de inemez; bağlantı gelince ('online') yeniden denenir.
    if (!offline && failureListeners.size) {
      console.warn('[katalog] CDN kopyası alınamadı, Firebase ile okunuyor:', err.message);
      for (const l of [...failureListeners]) l(err);
    }
    for (const s of [...subs]) s.onError(err);
  }
}

function refresh(force = false): Promise<void> {
  if (inflight) return inflight;
  if (!force && current && !current.fromCache && Date.now() - fetchedAt < STALE_MS) return Promise.resolve();
  inflight = load().finally(() => {
    inflight = null;
  });
  return inflight;
}

function listen() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && subs.size) void refresh();
  });
  window.addEventListener('online', () => {
    if (subs.size && (!current || current.fromCache)) void refresh(true);
  });
}

export function cdnSource(part: CatalogPart): DirectSource {
  return {
    direct(onSnap, onError) {
      const sub: Sub = { part, onSnap, onError, known: new Map() };
      subs.add(sub);
      listen();
      if (current) deliver(sub);
      void refresh();
      return () => {
        subs.delete(sub);
      };
    },
  };
}
