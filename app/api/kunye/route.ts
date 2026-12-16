// Künye fotoğrafı → okunan bilgi (fotoğrafla raf sayımı ve "Künyeden doldur"). Yalnız sahibe açık.
// Veritabanına dokunmaz, fotoğrafı saklamaz: istek bitince bellekten düşer. Eşleştirme ve yazma istemcide,
// kullanıcının onayıyla yapılır.
import { HttpError, jsonError, rateLimit, requireOwner } from '@/lib/server/auth';
import { sameOrigin } from '@/lib/server/limits';
import { readKunye, type KunyeImage } from '@/lib/server/kunye';

export const runtime = 'nodejs';
export const maxDuration = 60;

/** Vercel istek gövdesi sınırı 4,5 MB: istemci fotoğrafı ~2000 piksele küçültüp gönderir (~0,4–1 MB). */
const MAX_TOTAL = 4_300_000;
const MAX_FILES = 3;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) throw new HttpError(403, 'Başka siteden istek');
    const uid = await requireOwner(req);
    if (Number(req.headers.get('content-length') ?? 0) > MAX_TOTAL + 64_000) throw new HttpError(413, 'Fotoğraf çok büyük');
    rateLimit(`kunye:${uid}`, 600);
    if (!process.env.GEMINI_API_KEY) throw new HttpError(503, 'Künye okuma yapılandırılmadı');

    const form = await req.formData().catch(() => null);
    if (!form) throw new HttpError(400, 'Fotoğraf yok');
    const files = form.getAll('foto').filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f);
    if (!files.length) throw new HttpError(400, 'Fotoğraf yok');
    if (files.length > MAX_FILES) throw new HttpError(400, `En çok ${MAX_FILES} fotoğraf`);
    let total = 0;
    const images: KunyeImage[] = [];
    for (const f of files) {
      if (!TYPES.has(f.type)) throw new HttpError(415, 'Desteklenmeyen dosya türü');
      total += f.size;
      if (total > MAX_TOTAL) throw new HttpError(413, 'Fotoğraf çok büyük');
      images.push({ mimeType: f.type, data: Buffer.from(await f.arrayBuffer()).toString('base64') });
    }
    const amac = form.get('amac');
    const hint = amac === 'form' ? 'Kitap ekleme formunu doldurmak için okunuyor.' : '';
    const okuma = await readKunye(images, hint).catch((e: unknown) => {
      if (e instanceof HttpError) throw e;
      const status = (e as { status?: number })?.status;
      console.error('[kunye]', status ?? '', e instanceof Error ? e.message : e);
      // Model kotası ya da geçici kesinti: istemci sırayı bekletip yeniden dener
      throw new HttpError(status === 429 ? 429 : 502, status === 429 ? 'Okuma sınırı doldu' : 'Künye okunamadı');
    });
    return Response.json({ okuma }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return jsonError(e);
  }
}
