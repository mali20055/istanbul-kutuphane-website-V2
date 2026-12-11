'use client';
// Kâtip istemcisi (ARCHITECTURE.md §9): genişlet → yerel aday seçimi → sunucuda seçim (akış).
import { getBackend } from '@/lib/backend';
import { booksStore } from '@/lib/books/store';
import { ensureIndexed, getEngine } from '@/lib/search/index-store';
import { tokenize } from '@/lib/search/tokenize';
import type { Book } from '@/lib/books/schema';
import { MAX_CANDIDATES, OZET_LEN, type Candidate, type Expansion, type PickEvent } from './protocol';

export class KatipError extends Error {
  constructor(
    public kind: 'offline' | 'unavailable' | 'auth' | 'limit' | 'other',
    message: string,
  ) {
    super(message);
  }
}

async function call(path: string, body: unknown, signal?: AbortSignal) {
  if (!navigator.onLine) throw new KatipError('offline', 'Çevrimdışısın');
  const token = await (await getBackend()).idToken();
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new KatipError('unavailable', 'Sunucuya ulaşılamadı');
  }
  if (res.status === 401) throw new KatipError('auth', 'Oturum doğrulanamadı');
  if (res.status === 429) throw new KatipError('limit', 'Çok fazla soru');
  if (res.status === 503 || res.status === 502 || res.status >= 500) throw new KatipError('unavailable', 'Kâtip şu an hizmet dışı');
  if (!res.ok) throw new KatipError('other', 'İstek reddedildi');
  return res;
}

export async function expand(soru: string, signal?: AbortSignal): Promise<Expansion> {
  return (await call('/api/katip/genislet', { soru }, signal)).json();
}

/** Terimlerin her biriyle ara, kaç terimde çıktığına ve skora göre sırala, en fazla 150 aday. */
export function candidates(soru: string, exp: Expansion | null): Book[] {
  const rebuilt = ensureIndexed();
  const engine = getEngine();
  const score = new Map<string, number>();
  const hits: Record<string, number> = {};
  const terms = exp ? [...exp.anahtarKelimeler, ...exp.esAnlamlilar, ...exp.ilgiliAdlar] : [];
  // Sorunun kendi kelimeleri de aday üretir (genişletme olmasa da çalışsın).
  const own = tokenize(soru).filter((t) => t.length >= 4);
  for (const [i, t] of [...terms, ...own].entries()) {
    const weight = i < (exp?.anahtarKelimeler.length ?? 0) ? 3 : 1;
    const r = engine.search(t.replace(/["():\-]/g, ' '));
    hits[t] = r.relaxed ? 0 : r.ids.length + r.descriptionOnly.length;
    const add = (id: string, w: number) => score.set(id, (score.get(id) ?? 0) + w);
    if (!r.relaxed) for (const id of r.ids.slice(0, 80)) add(id, weight + (r.scores.get(id) ?? 0) / 100);
    // Konu çoğu zaman sadece açıklamada geçer (ör. "çeşme"): bu eşleşmeler daha düşük ağırlıkla aday olur.
    for (const id of r.descriptionOnly.slice(0, 60)) add(id, weight * 0.5);
  }
  let list = [...score].sort((a, b) => b[1] - a[1]).map(([id]) => booksStore.get(id)).filter((b): b is Book => !!b);
  const y = exp?.yilAraligi;
  if (y) {
    // Yıl aralığı YAYIN yılıdır; model dönem yılı verip her şeyi elerse süzgeci uygulama.
    const inRange = list.filter((b) => b.year != null && (y.min == null || b.year >= y.min) && (y.max == null || b.year <= y.max));
    if (inRange.length) list = inRange;
  }
  // Teşhis (konsol): dizin boyutu ve terim başına isabet. Kişisel veri içermez, sadece sayılar ve terimler.
  console.info('[katip] dizin:', engine.size, 'kitap', rebuilt ? '(yeniden kuruldu)' : '', '| kitaplık:', booksStore.map().size, '| aday:', list.length, '| isabetler:', hits);
  return list.slice(0, MAX_CANDIDATES);
}

const ozet = (d: string) => {
  const t = d.replace(/[*_#>`]/g, '').replace(/\s+/g, ' ').trim();
  return t.length > OZET_LEN ? `${t.slice(0, OZET_LEN).replace(/\s+\S*$/, '')}…` : t;
};

export const toCandidate = (b: Book): Candidate => ({ id: b.id, ad: b.title, yazar: b.author, yayinevi: b.publisher, yil: b.year, ozet: ozet(b.description) });

export async function* pick(soru: string, books: Book[], signal?: AbortSignal): AsyncGenerator<PickEvent> {
  const res = await call('/api/katip/sec', { soru, adaylar: books.map(toCandidate) }, signal);
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line) yield JSON.parse(line) as PickEvent;
    }
  }
  if (buf.trim()) yield JSON.parse(buf) as PickEvent;
}
