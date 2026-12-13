// ISBN → kitap bilgisi (K-29). Yalnız sahibe açık; veritabanına dokunmaz.
// Kitap ekleme formu kaynaklara önce tarayıcıdan doğrudan sorar (kendi IP kotası); buraya, tarayıcıdan ulaşılamayan
// kaynak için ya da raf sayımının ad önerisi için gelinir. Google'a GOOGLE_BOOKS_API_KEY varsa onunla sorulur
// (anahtarsız ortak kota sunucu IP'lerinde çabuk dolar). Hiçbir akış bu yanıta bağlı değildir: hata = boş liste.
import { HttpError, jsonError, rateLimit, requireOwner } from '@/lib/server/auth';
import { checkIsbn } from '@/lib/isbn';
import { FETCHERS, SOURCE_ORDER, type IsbnCandidate, type SourceKey } from '@/lib/isbn-lookup/sources';
import { mergeCandidates } from '@/lib/isbn-lookup/merge';

export const runtime = 'nodejs';

/** Raf sayımının kullandığı kısa özet (ilk aday). */
export type IsbnInfo = { title: string; authors: string[]; publisher: string; year: number | null; source: SourceKey };

type Result = { candidates: IsbnCandidate[]; failed: SourceKey[] };
const cache = new Map<string, { at: number; result: Result }>();
const TTL_MS = 6 * 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const uid = await requireOwner(req);
    rateLimit(`isbn:${uid}`, 1500);
    const body = (await req.json().catch(() => null)) as { isbn?: unknown; sources?: unknown } | null;
    const c = checkIsbn(typeof body?.isbn === 'string' ? body.isbn : '');
    if (!c.ok) throw new HttpError(400, 'Geçersiz ISBN');
    const wanted = Array.isArray(body?.sources) ? SOURCE_ORDER.filter((s) => (body.sources as unknown[]).includes(s)) : SOURCE_ORDER;
    const key = `${c.isbn}:${wanted.join(',')}`;
    const hit = cache.get(key);
    let result = hit && Date.now() - hit.at < TTL_MS ? hit.result : null;
    if (!result) {
      const settled = await Promise.allSettled(wanted.map((s) => FETCHERS[s](c.isbn, process.env.GOOGLE_BOOKS_API_KEY)));
      const failed: SourceKey[] = [];
      const all: IsbnCandidate[] = [];
      settled.forEach((r, i) => {
        if (r.status === 'fulfilled') all.push(...r.value);
        else {
          failed.push(wanted[i]);
          console.warn('[isbn]', wanted[i], (r.reason as Error)?.message);
        }
      });
      result = { candidates: mergeCandidates(all), failed };
      // Kaynak hatası önbelleğe alınmaz: biraz sonra yeniden denenebilsin.
      if (!failed.length) {
        if (cache.size > 3000) cache.clear();
        cache.set(key, { at: Date.now(), result });
      }
    }
    const first = result.candidates[0];
    const info: IsbnInfo | null = first ? { title: first.title, authors: first.authors, publisher: first.publisher, year: first.year, source: first.sources[0] } : null;
    return Response.json({ info, ...result });
  } catch (e) {
    return jsonError(e);
  }
}
