// Service worker (PWA.md §3). Serwist yerine elle yazılmış küçük bir SW: Next 16 + Turbopack ile
// derleme eklentisi gerektirmez (sapma, Faz 7 raporunda). Sürüm her derlemede değişir.
export const dynamic = 'force-static';

const VERSION = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? `b${Date.now().toString(36)}`;

// Yalın SW tipleri (proje tsconfig'i webworker kütüphanesini yüklemez).
type SwEvent = { waitUntil(p: Promise<unknown>): void; respondWith(r: Promise<Response> | Response): void; request: Request; data: unknown };
type SwScope = { addEventListener(type: string, cb: (e: SwEvent) => void): void; skipWaiting(): Promise<void>; clients: { claim(): Promise<void> } };

const SHELL = ['/', '/katalog', '/katip', '/mekan', '/ayarlar', '/giris', '/panel', '/panel/ekle', '/manifest.webmanifest', '/icons/icon-192.png', '/icon.svg'];

function sw(version: string, shell: string[]) {
  // Bu fonksiyon metne çevrilip SW olarak sunulur; kapsamı yalnızca kendisidir.
  const PAGES = 'kitaplik-sayfa-' + version;
  const STATIC = 'kitaplik-statik';
  const THUMBS = 'kitaplik-kapak-kucuk';
  const FULL = 'kitaplik-kapak';
  const LIMITS: Record<string, number> = { [THUMBS]: 400, [FULL]: 80 };

  const self_ = self as unknown as SwScope;

  async function precache() {
    const pages = await caches.open(PAGES);
    const statics = await caches.open(STATIC);
    const assets = new Set<string>();
    await Promise.all(
      shell.map(async (url) => {
        try {
          const res = await fetch(url, { credentials: 'same-origin', cache: 'reload' });
          if (!res.ok) return;
          await pages.put(url, res.clone());
          if ((res.headers.get('content-type') || '').includes('text/html')) {
            const html = await res.text();
            for (const m of html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) assets.add(m[0]);
          }
        } catch (e) {}
      }),
    );
    await Promise.all(
      [...assets].map(async (a) => {
        if (await statics.match(a)) return;
        try {
          const r = await fetch(a);
          if (r.ok) await statics.put(a, r);
        } catch (e) {}
      }),
    );
  }

  async function trim(name: string) {
    const max = LIMITS[name];
    if (!max) return;
    const c = await caches.open(name);
    const keys = await c.keys();
    for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
  }

  self_.addEventListener('install', (e) => {
    e.waitUntil(precache());
  });

  self_.addEventListener('activate', (e) => {
    e.waitUntil(
      (async () => {
        for (const k of await caches.keys()) if (k.startsWith('kitaplik-sayfa-') && k !== PAGES) await caches.delete(k);
        await self_.clients.claim();
      })(),
    );
  });

  self_.addEventListener('message', (e) => {
    if (e.data === 'SKIP_WAITING') self_.skipWaiting();
  });

  async function networkFirst(req: Request, key: string, timeout = 3500) {
    const cache = await caches.open(PAGES);
    try {
      const res = await Promise.race([
        fetch(req),
        new Promise<Response>((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), timeout)),
      ]);
      if (res.ok && res.type === 'basic') cache.put(key, res.clone());
      return res;
    } catch (e) {
      const hit = (await cache.match(key)) || (await cache.match(key.split('?')[0]));
      if (hit) return hit;
      throw e;
    }
  }

  self_.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);

    // Firebase Storage kapakları (Firestore/Auth API'lerine dokunulmaz)
    if (url.hostname === 'firebasestorage.googleapis.com' || url.hostname === 'storage.googleapis.com') {
      const thumb = url.pathname.includes('kapak_kucuk');
      const full = url.pathname.includes('kapak_gorselleri') || url.pathname.includes('kapak_resimleri');
      if (!thumb && !full) return;
      const name = thumb ? THUMBS : FULL;
      e.respondWith(
        (async () => {
          const c = await caches.open(name);
          const hit = await c.match(req);
          const net = fetch(req)
            .then(async (r) => {
              if (r.ok || r.type === 'opaque') {
                await c.put(req, r.clone());
                trim(name);
              }
              return r;
            })
            .catch(() => hit as Response);
          // küçük: bayat-iken-yenile; tam: önce önbellek
          return hit || net;
        })(),
      );
      return;
    }

    if (url.origin !== location.origin) return;
    if (url.pathname.startsWith('/api/')) return;
    if (url.pathname === '/sw.js') return;

    // Değişmez statik dosyalar (/zxing/<sürüm>/: barkod okuyucu WASM, sürüm klasörlü)
    if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/zxing/') || url.pathname.startsWith('/_next/image')) {
      e.respondWith(
        caches.open(STATIC).then(async (c) => {
          const hit = await c.match(req);
          if (hit) return hit;
          const r = await fetch(req);
          if (r.ok) c.put(req, r.clone());
          return r;
        }),
      );
      return;
    }

    // RSC (istemci gezintisi) yükleri: ağ önce, ziyaret edilenler çevrimdışı açılır
    if (req.headers.get('RSC') === '1') {
      e.respondWith(networkFirst(req, url.pathname + url.search).catch(() => Response.error()));
      return;
    }

    // Sayfa gezintisi: ağ önce, yoksa önbellek, o da yoksa kabuk
    if (req.mode === 'navigate') {
      e.respondWith(
        networkFirst(req, url.pathname).catch(async () => {
          const c = await caches.open(PAGES);
          const section = '/' + url.pathname.split('/')[1];
          return (await c.match(section)) || (await c.match('/katalog')) || (await c.match('/')) || Response.error();
        }),
      );
    }
  });
}

export function GET() {
  const body = `(${sw.toString()})(${JSON.stringify(VERSION)}, ${JSON.stringify(SHELL)});`;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  });
}
