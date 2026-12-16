// Fixture arka ucu (SADECE geliştirme): örnek veriyi bellekte tutar, yazmaları localStorage'a kaydeder.
// Canlı veriye hiçbir şekilde dokunmaz. Üretim paketine girmez (çağrı yerinde NODE_ENV korumalı içe aktarılır).
import { DELETE_FIELD, SERVER_TIME, isPlainObject, vectorValues, type Backend, type CollectionName, type RawSnapshot } from './types';

type Doc = Record<string, unknown>;
const STORE_KEY = 'fixture-yazmalar-v1';
const cols = new Map<CollectionName, Map<string, Doc>>();
const listeners = new Map<CollectionName, Set<(s: RawSnapshot) => void>>();
let loading: Promise<void> | null = null;

function col(name: CollectionName) {
  let m = cols.get(name);
  if (!m) cols.set(name, (m = new Map()));
  return m;
}

function persist() {
  try {
    const obj: Record<string, Record<string, Doc>> = {};
    for (const [k, v] of cols) obj[k] = Object.fromEntries(v);
    window.localStorage.setItem(STORE_KEY, JSON.stringify(obj));
  } catch {
    // kota dolarsa yazmalar sadece bu oturumda kalır
  }
}

async function load() {
  loading ??= (async () => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(STORE_KEY) : null;
    if (saved) {
      const obj = JSON.parse(saved) as Record<string, Record<string, Doc>>;
      for (const [k, v] of Object.entries(obj)) cols.set(k as CollectionName, new Map(Object.entries(v)));
      return;
    }
    const r = await fetch('/api/dev/fixture');
    if (!r.ok) throw new Error(`Örnek veri yüklenemedi (${r.status})`);
    const { books } = (await r.json()) as { books: Doc[] };
    for (const b of books) col('books').set(String(b.id), b);
  })();
  return loading;
}

function emit(name: CollectionName, changes: RawSnapshot['changes']) {
  for (const l of listeners.get(name) ?? []) l({ changes, fromCache: false, hasPendingWrites: false });
}

// Firestore'un set(merge) davranışı: iç içe düz nesneler alan alan birleşir.
function resolve(data: Doc, prev: Doc | undefined, merge: boolean): Doc {
  const base: Doc = merge && prev ? { ...prev } : {};
  for (const [k, v] of Object.entries(data)) {
    if (v === DELETE_FIELD) delete base[k];
    else if (v === SERVER_TIME) base[k] = Date.now();
    else if (vectorValues(v)) base[k] = vectorValues(v);
    else if (isPlainObject(v)) base[k] = resolve(v, isPlainObject(base[k]) ? base[k] : undefined, merge);
    else base[k] = v;
  }
  return base;
}

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result));
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(b);
  });
}

export const fixtureBackend: Backend = {
  kind: 'fixture',
  subscribe(name, onSnap, onError) {
    let set = listeners.get(name);
    if (!set) listeners.set(name, (set = new Set()));
    set.add(onSnap);
    let cancelled = false;
    load()
      .then(() => {
        if (cancelled) return;
        onSnap({
          changes: [...col(name)].map(([id, data]) => ({ type: 'added' as const, id, data })),
          fromCache: false,
          hasPendingWrites: false,
        });
      })
      .catch((e: unknown) => !cancelled && onError(e instanceof Error ? e : new Error(String(e))));
    return () => {
      cancelled = true;
      set.delete(onSnap);
    };
  },
  newId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) => chars[n % chars.length]).join('');
  },
  async commit(ops) {
    await load();
    const byCol = new Map<CollectionName, RawSnapshot['changes']>();
    for (const op of ops) {
      const m = col(op.col);
      const list = byCol.get(op.col) ?? [];
      if (op.kind === 'delete') {
        if (m.delete(op.id)) list.push({ type: 'removed', id: op.id });
      } else {
        const prev = m.get(op.id);
        const next = resolve(op.data, prev, op.merge ?? true);
        m.set(op.id, next);
        list.push({ type: prev ? 'modified' : 'added', id: op.id, data: next });
      }
      byCol.set(op.col, list);
    }
    persist();
    await new Promise((r) => setTimeout(r, 60));
    for (const [name, changes] of byCol) emit(name, changes);
    return { synced: true };
  },
  async uploadCover(id, _full, thumb, onProgress) {
    // Fixture'da Storage yok: küçük görsel data URL olarak saklanır (tam görsel yerine de o kullanılır).
    for (const f of [0.3, 0.6, 1]) {
      await new Promise((r) => setTimeout(r, 120));
      onProgress?.(f);
    }
    const url = await blobToDataUrl(thumb);
    return { imageUrl: url, thumbUrl: url, coverPath: `kapak_gorselleri/${id}.jpg` };
  },
  async deleteCover() {},
  async changePassword(oldPassword) {
    if (oldPassword !== 'kitaplik') throw Object.assign(new Error('yanlış'), { code: 'auth/invalid-credential' });
    // Fixture'da parola değişmez.
  },
  async idToken() {
    return 'fixture-token';
  },
};

/** Geliştirme: örnek veriye geri dön (ayarlarda düğme). */
export function resetFixture() {
  window.localStorage.removeItem(STORE_KEY);
  window.location.reload();
}
