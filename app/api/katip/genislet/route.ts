// Kâtip 1. adım: soruyu arama terimlerine genişletir (yapılandırılmış çıktı).
import { Type } from '@google/genai';
import { bearerToken, HttpError, identify, isLiveToken, jsonError, limitQuestion } from '@/lib/server/auth';
import { gemini, model, withRetry } from '@/lib/server/gemini';
import { issueTicket, sameOrigin } from '@/lib/server/limits';
import { embed, embedConfig, nearestBooks } from '@/lib/server/vectors';
import type { Expansion } from '@/lib/katip/protocol';

export const runtime = 'nodejs';

const schema = {
  type: Type.OBJECT,
  properties: {
    anahtarKelimeler: { type: Type.ARRAY, items: { type: Type.STRING } },
    esAnlamlilar: { type: Type.ARRAY, items: { type: Type.STRING } },
    ilgiliAdlar: { type: Type.ARRAY, items: { type: Type.STRING } },
    yilMin: { type: Type.INTEGER, nullable: true },
    yilMax: { type: Type.INTEGER, nullable: true },
  },
  required: ['anahtarKelimeler', 'esAnlamlilar', 'ilgiliAdlar'],
};

const SYSTEM = `Sen İstanbul konulu kişisel bir kitaplığın kâtibisin. Kullanıcının sorusunu, kitap ADLARINDA, YAZAR ve YAYINEVİ adlarında geçebilecek Türkçe arama terimlerine genişlet.
- anahtarKelimeler: sorunun özü, 1-2 kelimelik terimler (en çok 8).
- esAnlamlilar: aynı kavramın kitap adlarında geçebilecek başka söylenişleri, eski/yeni adlar, Osmanlıca-Türkçe karşılıklar (en çok 10). Örn. "Konstantinopolis", "Dersaadet", "Bizantion".
- ilgiliAdlar: ilgili semtler, yapılar, kişiler, dönemler, olaylar (en çok 12). Örn. "Rumelihisarı", "Mimar Sinan", "Lale Devri".
- yilMin/yilMax: soru açıkça bir yayın yılı aralığı istiyorsa doldur, yoksa null.
Terimler kısa olsun; cümle yazma. Uydurma kitap adı yazma.`;

export async function POST(req: Request) {
  try {
    // Herkese açık (K-26): ziyaretçi de sorar; sınırları ayrıdır.
    if (!sameOrigin(req)) throw new HttpError(403, 'Başka siteden istek');
    const caller = await identify(req);
    await limitQuestion(caller);
    const body = (await req.json().catch(() => null)) as { soru?: unknown; onceki?: unknown } | null;
    const soru = typeof body?.soru === 'string' ? body.soru.trim().slice(0, 500) : '';
    const onceki = typeof body?.onceki === 'string' ? body.onceki.trim().slice(0, 500) : '';
    if (!soru) throw new HttpError(400, 'Soru boş');
    const ai = gemini(); // yapılandırılmamışsa 503 burada döner
    // Genişletme ve anlam araması paralel; anlam araması başarısız olursa Kâtip sözcük adaylarıyla devam eder.
    // Sahip kendi belirteciyle, ziyaretçi belirteçsiz okur (book_vectors herkese okunur, K-26).
    const token = caller.owner ? bearerToken(req) : null;
    const vectorSearch: Promise<{ yakinlar: string[]; vektor: Expansion['vektor'] }> = isLiveToken(token ?? '')
      ? embed(soru, embedConfig().queryTask)
          .then((v) => nearestBooks(token, v))
          .then((n) => ({ yakinlar: n.map((x) => x.id), vektor: 'tamam' as const }))
          .catch((e) => {
            console.error('[katip] anlam araması:', e instanceof Error ? e.message : e);
            return { yakinlar: [], vektor: 'hata' as const };
          })
      : Promise.resolve({ yakinlar: [], vektor: 'yok' as const });
    // Genişletme geçici hatalarda yeniden denenir; yine de olmazsa Kâtip durmaz: sorunun kendi kelimeleri
    // ve anlam araması ile seçim adımına geçilir (genisletme: 'hata').
    const expansion = withRetry(() =>
      ai.models.generateContent({
        model: model(),
        contents: onceki ? `Önceki soru: ${onceki}\nYeni soru (öncekinin devamı olabilir; terimleri ikisini birlikte düşünerek üret): ${soru}` : soru,
        config: { systemInstruction: SYSTEM, responseMimeType: 'application/json', responseSchema: schema, temperature: 0.3 },
      }),
    )
      .then((res) => ({ raw: JSON.parse(res.text ?? '{}') as Record<string, unknown>, ok: true }))
      .catch((e: unknown) => {
        console.error('[katip/genislet]', e instanceof Error ? e.message : e);
        return { raw: {} as Record<string, unknown>, ok: false };
      });
    const [{ raw, ok }, vec] = await Promise.all([expansion, vectorSearch]);
    const list = (v: unknown, n: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim().slice(0, 60)).slice(0, n) : []);
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);
    const yilMin = num(raw.yilMin);
    const yilMax = num(raw.yilMax);
    const out: Expansion = {
      anahtarKelimeler: list(raw.anahtarKelimeler, 8),
      esAnlamlilar: list(raw.esAnlamlilar, 10),
      ilgiliAdlar: list(raw.ilgiliAdlar, 12),
      yilAraligi: yilMin != null || yilMax != null ? { min: yilMin, max: yilMax } : null,
      genisletme: ok ? 'tamam' : 'hata',
      ...vec,
      // Seçim adımı için bilet (ziyaretçide şart; H14)
      bilet: issueTicket(soru),
    };
    return Response.json(out);
  } catch (e) {
    if (!(e instanceof HttpError) && e instanceof Error) return Response.json({ error: 'Kâtibe ulaşılamadı' }, { status: 502 });
    return jsonError(e);
  }
}
