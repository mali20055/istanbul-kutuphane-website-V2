// Kaynakta bulunan kapağı forma almak için aracı (K-29). Tarayıcı Google/Archive görsellerini CORS yüzünden
// doğrudan okuyamaz; bu uç yalnız sahibe ve yalnız aşağıdaki kapak sunucularına açıktır (açık vekil değildir).
import { HttpError, jsonError, rateLimit, requireOwner } from '@/lib/server/auth';
import { allowedCoverUrl } from '@/lib/isbn-lookup/cover-hosts';

export const runtime = 'nodejs';

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const uid = await requireOwner(req);
    rateLimit(`kapak:${uid}`, 600);
    const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
    let url = allowedCoverUrl(typeof body?.url === 'string' ? body.url : '');
    if (!url) throw new HttpError(400, 'Bu adresten kapak alınmaz');
    // Yönlendirmeler elle izlenir: her adımda sunucu yeniden denetlenir.
    for (let hop = 0; hop < 4; hop++) {
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { Accept: 'image/*' } });
      if (res.status >= 300 && res.status < 400) {
        const next = allowedCoverUrl(new URL(res.headers.get('location') ?? '', url).toString());
        if (!next) throw new HttpError(400, 'Kapak beklenmeyen bir adrese yönlendi');
        url = next;
        continue;
      }
      if (!res.ok) throw new HttpError(404, 'Kapak bulunamadı');
      const type = res.headers.get('content-type') ?? '';
      if (!/^image\/(jpeg|png|webp|gif)/.test(type)) throw new HttpError(415, 'Kapak görsel değil');
      const buf = await res.arrayBuffer();
      if (buf.byteLength > MAX_BYTES) throw new HttpError(413, 'Kapak çok büyük');
      // Kaynakların "görsel yok" yer tutucuları birkaç yüz baytlık olur.
      if (buf.byteLength < 1500) throw new HttpError(404, 'Kapak bulunamadı');
      return new Response(buf, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600' } });
    }
    throw new HttpError(400, 'Çok fazla yönlendirme');
  } catch (e) {
    return jsonError(e);
  }
}
