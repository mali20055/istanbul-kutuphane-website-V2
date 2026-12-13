'use client';
// Tarayıcıdan ISBN sorgusu (K-29): dört kaynağa aynı anda sorulur, her yanıt geldiği an ekrana düşer.
// Bir kaynağa tarayıcıdan ulaşılamazsa (kota, CORS, ağ) aynı kaynak sunucu üzerinden bir kez daha denenir.
import { getBackend } from '@/lib/backend';
import { FETCHERS, SOURCE_ORDER, type IsbnCandidate, type SourceKey } from './sources';
import { mergeCandidates } from './merge';

export type SourceState = 'loading' | 'found' | 'empty' | 'failed';
export type LookupState = { isbn: string; status: Record<SourceKey, SourceState>; candidates: IsbnCandidate[]; done: boolean };

const memo = new Map<string, LookupState>();

async function authHeaders() {
  const backend = await getBackend();
  const token = await backend.idToken();
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` };
}

async function viaServer(isbn: string, source: SourceKey): Promise<IsbnCandidate[]> {
  const res = await fetch('/api/isbn', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ isbn, sources: [source] }), signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()) as { candidates?: IsbnCandidate[]; failed?: SourceKey[] };
  if (d.failed?.includes(source)) throw new Error('kaynak yanıt vermedi');
  return d.candidates ?? [];
}

/** Sorguyu başlatır; her kaynak yanıtladığında `onUpdate` yeni durumla çağrılır. Sonuç akılda tutulur. */
export async function lookupIsbnAll(isbn: string, onUpdate: (s: LookupState) => void, isAlive: () => boolean = () => true): Promise<LookupState> {
  const cached = memo.get(isbn);
  if (cached) {
    onUpdate(cached);
    return cached;
  }
  const raw: IsbnCandidate[] = [];
  let state: LookupState = { isbn, status: Object.fromEntries(SOURCE_ORDER.map((s) => [s, 'loading'])) as Record<SourceKey, SourceState>, candidates: [], done: false };
  onUpdate(state);
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  await Promise.all(
    SOURCE_ORDER.map(async (s) => {
      let found: IsbnCandidate[] | null = null;
      if (!offline) {
        try {
          found = await FETCHERS[s](isbn);
        } catch {
          try {
            found = await viaServer(isbn, s);
          } catch {
            found = null;
          }
        }
      }
      if (found) raw.push(...found);
      state = { ...state, status: { ...state.status, [s]: found == null ? 'failed' : found.length ? 'found' : 'empty' }, candidates: mergeCandidates(raw) };
      if (isAlive()) onUpdate(state);
    }),
  );
  state = { ...state, done: true };
  // Hata veren kaynak varsa akılda tutulmaz: yeniden açınca tekrar denenir.
  if (!Object.values(state.status).includes('failed')) memo.set(isbn, state);
  if (isAlive()) onUpdate(state);
  return state;
}

/** Kaynaktaki kapağı (sunucu aracısıyla) indirir. */
export async function fetchCoverBlob(url: string): Promise<Blob> {
  const res = await fetch('/api/isbn/kapak', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ url }), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'Kapak alınamadı');
  return res.blob();
}
