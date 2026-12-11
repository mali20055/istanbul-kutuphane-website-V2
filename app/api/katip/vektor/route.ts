// Yeni/düzenlenen kitabın açıklama vektörünü üretir (K-21). İstemci sonucu `book_vectors/{id}`'ye kendisi yazar
// (kurallar sahibe açık); sunucu veritabanına dokunmaz. Metin, mevcut vektörlerle aynı kuralla kurulur.
import { HttpError, jsonError, rateLimit, requireOwner } from '@/lib/server/auth';
import { embed, embedConfig } from '@/lib/server/vectors';
import { embedText, textHash } from '@/lib/katip/vectors';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const uid = await requireOwner(req);
    rateLimit(`vektor:${uid}`, 300);
    const body = (await req.json().catch(() => null)) as { ad?: unknown; aciklama?: unknown } | null;
    const ad = typeof body?.ad === 'string' ? body.ad.slice(0, 500) : '';
    const aciklama = typeof body?.aciklama === 'string' ? body.aciklama.slice(0, 20000) : '';
    const cfg = embedConfig();
    const text = embedText(ad, aciklama, cfg.textMode);
    if (!text) throw new HttpError(400, 'Gömülecek açıklama yok');
    const values = await embed(text, cfg.docTask);
    return Response.json({ values, model: cfg.model, task: cfg.docTask, sourceHash: await textHash(text) });
  } catch (e) {
    if (!(e instanceof HttpError) && e instanceof Error) {
      console.error('[katip] vektör üretimi:', e.message);
      return Response.json({ error: 'Vektör üretilemedi' }, { status: 502 });
    }
    return jsonError(e);
  }
}
