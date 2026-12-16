// Ziyaretçi kataloğu (Paket C): fiyatsız kitaplar, salonlar ve raflar tek JSON'da, Vercel'in kenar önbelleğinden.
// Ziyaretçi tarayıcısı Firebase SDK'sı indirmez (~190 KB daha az JS); Firestore okuması önbellek başına bir kez.
// Sahip bu rotayı kullanmaz: canlı Firestore dinleyicisiyle fiyatlı `books`'u okur.
import { CatalogReadError, catalogSource, readPublicCatalog } from '@/lib/server/public-catalog';

export const runtime = 'nodejs';
// Derlemede çizilmez: Firestore derleme anında değil, istek anında okunur. Önbelleği CDN tutar.
export const dynamic = 'force-dynamic';

// Kenar önbelleği: 60 sn taze; 10 dk boyunca eski kopya anında verilip arkada yenilenir; Firestore'a
// ulaşılamazsa bir gün eski kopya verilir. Tarayıcı kendisi saklamaz (max-age=0): her açılışta kenara sorar.
// Yalnız Cache-Control olduğunda Vercel s-maxage ve stale-* yönergelerini tarayıcıya iletmeden kendisi kullanır.
const CDN_CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600, stale-if-error=86400';

export async function GET() {
  const src = catalogSource();
  if (!src) return Response.json({ error: 'Katalog kaynağı yapılandırılmamış' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  try {
    const data = await readPublicCatalog(src, AbortSignal.timeout(15_000));
    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': CDN_CACHE },
    });
  } catch (e) {
    if (!(e instanceof CatalogReadError)) console.error('[katalog]', e instanceof Error ? e.message : e);
    // Kenar önbelleği hata yanıtını saklamaz; elinde kopya varsa onu verir (stale-if-error).
    return Response.json({ error: 'Katalog şu an okunamadı' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
