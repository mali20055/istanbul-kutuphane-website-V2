// Kâtip 2. adım: adaylar arasından seçer, gerekçesiyle akış olarak döner. Her id aday listesine karşı doğrulanır.
import { HttpError, identify, jsonError, limitPick } from '@/lib/server/auth';
import { sameOrigin } from '@/lib/server/limits';
import { extractJsonObjects, gemini, isTransient, selectModel, withRetry } from '@/lib/server/gemini';
import { MAX_CANDIDATES, MAX_PICKS, OZET_LEN, type Candidate, type PickEvent } from '@/lib/katip/protocol';

export const runtime = 'nodejs';

const SYSTEM = `Sen İstanbul konulu kişisel bir kitaplığın kâtibisin. Sana bir soru ve kitaplıktaki ADAY kitapların künyeleri (id, ad, yazar, yayınevi, yıl) ve varsa açıklamalarının kısa özeti (ozet) verilecek.
Kurallar:
- YALNIZCA aday listesindeki kitapları öner. Listede olmayan kitap adı ASLA yazma.
- Soruya en uygun en çok ${MAX_PICKS} kitabı, en uygundan başlayarak seç. Uygun olan yoksa hiç önerme.
- Sadece künyeye ve özete bakarak akıl yürütüyorsun; bunların dışında kitabın içeriğini bildiğini iddia etme. Neden cümlesi kısa, somut ve dürüst olsun; dayanağın özetse onu an ("Açıklamasına göre Tophane ve Azapkapı çeşmelerini ele alıyor" gibi).
- Çıktıyı JSON Lines olarak yaz: her satır tek bir JSON nesnesi, başka hiçbir metin yok.
  İlk satır: {"type":"giris","metin":"<soruya bir cümlelik sıcak, kısa giriş>"}
  Sonra her öneri için: {"type":"oneri","id":"<aday id>","neden":"<tek cümle>"}
- Türkçe yaz, "sen" diye hitap et.`;

function clean(c: unknown): Candidate | null {
  if (!c || typeof c !== 'object') return null;
  const o = c as Record<string, unknown>;
  const s = (v: unknown, n = 300) => (typeof v === 'string' ? v.slice(0, n) : '');
  const id = s(o.id, 64);
  if (!id) return null;
  return { id, ad: s(o.ad), yazar: s(o.yazar, 200), yayinevi: s(o.yayinevi, 200), yil: typeof o.yil === 'number' ? o.yil : null, ozet: s(o.ozet, OZET_LEN + 20) };
}

export async function POST(req: Request) {
  let soru: string;
  let adaylar: Candidate[];
  let onceki = '';
  try {
    if (!sameOrigin(req)) throw new HttpError(403, 'Başka siteden istek');
    const caller = await identify(req);
    const body = (await req.json().catch(() => null)) as { soru?: unknown; adaylar?: unknown; onceki?: unknown; bilet?: unknown } | null;
    soru = typeof body?.soru === 'string' ? body.soru.trim().slice(0, 500) : '';
    await limitPick(caller, soru, body?.bilet);
    onceki = typeof body?.onceki === 'string' ? body.onceki.trim().slice(0, 500) : '';
    adaylar = (Array.isArray(body?.adaylar) ? body.adaylar : []).map(clean).filter((c): c is Candidate => !!c).slice(0, MAX_CANDIDATES);
    if (!soru) throw new HttpError(400, 'Soru boş');
    gemini();
  } catch (e) {
    return jsonError(e);
  }

  const valid = new Set(adaylar.map((c) => c.id));
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (ev: PickEvent) => controller.enqueue(enc.encode(JSON.stringify(ev) + '\n'));
      if (!adaylar.length) {
        send({ type: 'giris', metin: 'Bu soruyla eşleşen bir aday bulamadım.' });
        send({ type: 'son' });
        controller.close();
        return;
      }
      const seen = new Set<string>();
      let picks = 0;
      let intro = false;
      const take = (o: Record<string, unknown>) => {
        if (o.type === 'giris' && typeof o.metin === 'string' && !intro) {
          intro = true;
          send({ type: 'giris', metin: o.metin.slice(0, 400) });
        } else if ((o.type === 'oneri' || (o.type == null && 'id' in o)) && typeof o.id === 'string' && valid.has(o.id) && !seen.has(o.id) && picks < MAX_PICKS) {
          seen.add(o.id);
          picks++;
          send({ type: 'oneri', id: o.id, neden: typeof o.neden === 'string' ? o.neden.slice(0, 300) : '' });
        }
      };
      const handle = (line: string) => {
        const t = line.trim().replace(/^```(json)?/, '').replace(/```$/, '').replace(/^\[|\]$|,$/g, '').trim();
        if (!t.startsWith('{')) return;
        try {
          take(JSON.parse(t) as Record<string, unknown>);
        } catch {
          /* yarım ya da bozuk satır: sonda metnin tamamından yeniden toplanır */
        }
      };
      const list = adaylar.map((c) => JSON.stringify({ id: c.id, ad: c.ad, yazar: c.yazar, yayinevi: c.yayinevi, yil: c.yil, ...(c.ozet ? { ozet: c.ozet } : {}) })).join('\n');
      const contents = `${onceki ? `Önceki soru (bu soru onun devamı olabilir): ${onceki}\n\n` : ''}Soru: ${soru}\n\nAdaylar (JSON Lines):\n${list}`;
      // Akış hiç çıktı vermeden koparsa bir kez baştan denenir; çıktı başladıktan sonra kopan akışta
      // o ana kadar gelen öneriler korunur (hata yerine olağan son).
      for (let attempt = 0; attempt < 2; attempt++) {
        let all = '';
        let buf = '';
        try {
          const it = await withRetry(() => gemini().models.generateContentStream({ model: selectModel(), contents, config: { systemInstruction: SYSTEM, temperature: 0.4 } }));
          for await (const chunk of it) {
            const piece = chunk.text ?? '';
            all += piece;
            buf += piece;
            let i: number;
            while ((i = buf.indexOf('\n')) >= 0) {
              handle(buf.slice(0, i));
              buf = buf.slice(i + 1);
            }
          }
          handle(buf);
          // Model satır satır yazmadıysa (tek satırlık dizi, kod bloğu…) metnin tamamından topla.
          if (!picks) for (const o of extractJsonObjects(all)) take(o);
          send({ type: 'son' });
          break;
        } catch (e) {
          console.error('[katip/sec]', e instanceof Error ? e.message : e);
          for (const o of extractJsonObjects(all)) take(o);
          if (picks || intro) {
            send({ type: 'son' });
            break;
          }
          if (attempt === 1 || !isTransient(e)) {
            send({ type: 'hata', mesaj: 'Kâtibe ulaşılamadı.' });
            break;
          }
        }
      }
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
}
