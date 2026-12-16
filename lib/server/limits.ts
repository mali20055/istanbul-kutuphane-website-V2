// Paylaşılan sayaç (H14). Vercel aynı anda birden çok sunucu örneği açar ve soğuk başlangıçta bellek sıfırlanır;
// bu yüzden bellekteki sayaç ziyaretçi sınırını gerçekten tutmaz. Upstash Redis (REST) ortamda tanımlıysa
// sayaç orada tutulur; tanımlı değilse ya da ulaşılamazsa bellekteki sayaca düşülür (eski davranış).
// Ek bağımlılık yok: Upstash'in REST arayüzü düz fetch ile konuşur.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const env = () => ({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '',
});

export const sharedCounterConfigured = () => {
  const { url, token } = env();
  return !!(url && token);
};

/** IP adresi düz yazılmaz: kısa bir özet anahtar olur (kişisel veri sayaçta durmasın). */
export function hashKey(s: string) {
  return createHash('sha256').update(`katip|${s}`).digest('base64url').slice(0, 22);
}

/**
 * Sabit pencereli paylaşılan sayaç: bu penceredeki yeni değeri döner. Yapılandırılmamışsa ya da 1,5 sn içinde
 * yanıt gelmezse null (çağıran bellekteki sayaca düşer).
 */
export async function sharedIncrement(key: string, windowMs: number, now = Date.now()): Promise<number | null> {
  const { url, token } = env();
  if (!url || !token) return null;
  const k = `katip:${key}:${Math.floor(now / windowMs)}`;
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['INCR', k],
        ['PEXPIRE', k, String(windowMs)],
      ]),
      signal: AbortSignal.timeout(1500),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const out = (await res.json()) as { result?: unknown }[];
    const n = Number(out?.[0]?.result);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- seçim bileti

const TICKET_MS = 15 * 60 * 1000;

function ticketSecret() {
  const base = process.env.KATIP_BILET_ANAHTARI || process.env.GEMINI_API_KEY || '';
  return createHash('sha256').update(`katip-bilet|${base}`).digest();
}

const normQ = (s: string) => s.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').slice(0, 500);

/**
 * Genişletme adımı bir bilet verir; ziyaretçinin seçim adımı ancak bu biletle, aynı soru için çalışır.
 * Böylece seçim adımı (modele aday listesi gönderen) soru sınırının dışında kullanılamaz.
 */
export function issueTicket(soru: string, now = Date.now()) {
  const exp = now + TICKET_MS;
  const sig = createHmac('sha256', ticketSecret()).update(`${exp}|${normQ(soru)}`).digest('base64url');
  return `${exp}.${sig}`;
}

export function verifyTicket(ticket: unknown, soru: string, now = Date.now()): string | null {
  if (typeof ticket !== 'string') return null;
  const [expS, sig] = ticket.split('.');
  const exp = Number(expS);
  if (!sig || !Number.isFinite(exp) || exp < now || exp > now + TICKET_MS + 60_000) return null;
  const want = createHmac('sha256', ticketSecret()).update(`${exp}|${normQ(soru)}`).digest();
  let got: Buffer;
  try {
    got = Buffer.from(sig, 'base64url');
  } catch {
    return null;
  }
  return got.length === want.length && timingSafeEqual(got, want) ? sig : null;
}

// ---------------------------------------------------------------- köken

/** Tarayıcıdan gelen isteğin kökeni bu site mi? Origin yoksa (aynı köken GET, sunucudan istek) geçer. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    const o = new URL(origin);
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host;
    return o.host === host;
  } catch {
    return false;
  }
}
