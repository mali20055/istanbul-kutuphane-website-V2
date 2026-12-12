// ISBN → ad/yazar/yayınevi/yıl (raf sayımında eşleştirmeye ön öneri). Yalnız sahibe açık; veritabanına dokunmaz.
// Kaynaklar: Google Books (GOOGLE_BOOKS_API_KEY varsa onunla; anahtarsız ortak kota çabuk dolar), sonra Open Library.
// Bulunamazsa ya da kaynaklar yanıt vermezse boş döner: sayım akışı bu yanıta asla bağlı değildir.
import { HttpError, jsonError, rateLimit, requireOwner } from '@/lib/server/auth';
import { checkIsbn } from '@/lib/isbn';

export const runtime = 'nodejs';

export type IsbnInfo = { title: string; authors: string[]; publisher: string; year: number | null; source: 'google' | 'openlibrary' };

const cache = new Map<string, IsbnInfo | null>();
const TIMEOUT_MS = 4000;

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const yearOf = (s: unknown) => {
  const m = typeof s === 'string' ? s.match(/\b(1[5-9]\d\d|20\d\d)\b/) : null;
  return m ? Number(m[1]) : null;
};

async function google(isbn: string): Promise<IsbnInfo | null> {
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}${key ? `&key=${encodeURIComponent(key)}` : ''}`;
  const d = (await getJson(url)) as { items?: { volumeInfo?: { title?: string; subtitle?: string; authors?: string[]; publisher?: string; publishedDate?: string } }[] };
  const v = d.items?.[0]?.volumeInfo;
  if (!v?.title) return null;
  return { title: v.title, authors: v.authors ?? [], publisher: v.publisher ?? '', year: yearOf(v.publishedDate), source: 'google' };
}

async function openLibrary(isbn: string): Promise<IsbnInfo | null> {
  const d = (await getJson(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`)) as Record<
    string,
    { title?: string; authors?: { name?: string }[]; publishers?: { name?: string }[]; publish_date?: string }
  >;
  const v = d[`ISBN:${isbn}`];
  if (!v?.title) return null;
  return {
    title: v.title,
    authors: (v.authors ?? []).map((a) => a.name ?? '').filter(Boolean),
    publisher: v.publishers?.[0]?.name ?? '',
    year: yearOf(v.publish_date),
    source: 'openlibrary',
  };
}

export async function POST(req: Request) {
  try {
    const uid = await requireOwner(req);
    rateLimit(`isbn:${uid}`, 1500);
    const body = (await req.json().catch(() => null)) as { isbn?: unknown } | null;
    const c = checkIsbn(typeof body?.isbn === 'string' ? body.isbn : '');
    if (!c.ok) throw new HttpError(400, 'Geçersiz ISBN');
    if (cache.has(c.isbn)) return Response.json({ info: cache.get(c.isbn) });
    let info: IsbnInfo | null = null;
    for (const source of [google, openLibrary]) {
      try {
        info = await source(c.isbn);
        if (info) break;
      } catch (e) {
        console.warn('[isbn]', source.name, (e as Error).message);
      }
    }
    if (cache.size > 5000) cache.clear();
    cache.set(c.isbn, info);
    return Response.json({ info });
  } catch (e) {
    return jsonError(e);
  }
}
