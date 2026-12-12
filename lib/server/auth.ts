// Kâtip API'si için kimlik doğrulama (ARCHITECTURE.md §9): Firebase ID belirteci, Google JWKS'ine karşı jose ile.
import { createRemoteJWKSet, decodeJwt, jwtVerify } from 'jose';

const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function bearerToken(req: Request) {
  const header = req.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

/** Canlı Firestore'a bu belirteçle REST isteği atılabilir mi? (fixture/emülatör belirteçleri hayır.) */
export function isLiveToken(token: string) {
  return process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_DATA_SOURCE === 'live' || !process.env.NEXT_PUBLIC_DATA_SOURCE
    ? token !== 'fixture-token'
    : false;
}

export async function requireOwner(req: Request): Promise<string> {
  const token = bearerToken(req);
  if (!token) throw new HttpError(401, 'Giriş gerekli');

  // Geliştirme: fixture ve emülatör belirteçleri (üretim derlemesinde bu dallar ölü kod).
  if (process.env.NODE_ENV !== 'production') {
    const src = process.env.NEXT_PUBLIC_DATA_SOURCE;
    if (src === 'fixture' && token === 'fixture-token') return 'fixture-owner';
    if (src === 'emulator') {
      try {
        const p = decodeJwt(token);
        if (p.sub) return p.sub;
      } catch {
        /* düş */
      }
      throw new HttpError(401, 'Geçersiz belirteç');
    }
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const owner = process.env.LIBRARY_OWNER_UID;
  if (!projectId || !owner) throw new HttpError(503, 'Sunucu yapılandırması eksik');
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ['RS256'],
    });
    if (payload.sub !== owner) throw new HttpError(401, 'Yetkisiz');
    return payload.sub;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(401, 'Geçersiz belirteç');
  }
}

// Basit hız sınırı (sunucu örneği başına): kişisel kullanım için yeterli.
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max = 150, windowMs = 60 * 60 * 1000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new HttpError(429, 'Çok fazla istek');
  list.push(now);
  hits.set(key, list);
}

/** İsteği yapan: sahip (geçerli belirteç) ya da ziyaretçi (K-26). Geçersiz/eski belirteç ziyaretçi sayılır. */
export type Caller = { owner: true; uid: string; key: string } | { owner: false; key: string };

export function clientIp(req: Request) {
  const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return fwd || req.headers.get('x-real-ip') || 'bilinmiyor';
}

export async function identify(req: Request): Promise<Caller> {
  if (bearerToken(req)) {
    try {
      const uid = await requireOwner(req);
      return { owner: true, uid, key: uid };
    } catch {
      /* ziyaretçi olarak devam */
    }
  }
  return { owner: false, key: `ip:${clientIp(req)}` };
}

// Ziyaretçi Kâtip sınırları (K-26). Sunucu örneği başına bellekte; Vercel birden çok örnek açabileceği için
// gerçek tavan Gemini anahtarının kotasıdır (Google AI Studio / Cloud Console). Ortamdan ayarlanabilir.
const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : d;
};
export const VISITOR_LIMITS = {
  perHour: num(process.env.KATIP_ZIYARETCI_SAATLIK, 12),
  perDay: num(process.env.KATIP_ZIYARETCI_GUNLUK, 40),
  siteDaily: num(process.env.KATIP_ZIYARETCI_GENEL_GUNLUK, 400),
};
const DAY = 24 * 60 * 60 * 1000;

/** Kâtibe yeni bir soru (genişletme adımı) sayılır. Sahip için eski sınır, ziyaretçi için üç sınır. */
export function limitQuestion(c: Caller) {
  if (c.owner) return rateLimit(c.key);
  if (VISITOR_LIMITS.siteDaily === 0) throw new HttpError(403, 'Kâtip ziyaretçilere kapalı');
  // Önce kişisel sınırlar: tek bir ziyaretçi genel tavanı tüketemesin.
  rateLimit(`${c.key}:saat`, VISITOR_LIMITS.perHour);
  rateLimit(`${c.key}:gun`, VISITOR_LIMITS.perDay, DAY);
  rateLimit('ziyaretci:genel', VISITOR_LIMITS.siteDaily, DAY);
}

/** Seçim adımı: soru başına bir-iki çağrı; kötüye kullanıma karşı ayrı, geniş bir sınır. */
export function limitPick(c: Caller) {
  if (c.owner) return rateLimit(c.key);
  rateLimit(`${c.key}:sec`, VISITOR_LIMITS.perHour * 3);
}

export function jsonError(e: unknown) {
  const status = e instanceof HttpError ? e.status : 500;
  const message = e instanceof HttpError ? e.message : 'Beklenmeyen hata';
  if (!(e instanceof HttpError)) console.error('[katip]', e);
  return Response.json({ error: message }, { status });
}
