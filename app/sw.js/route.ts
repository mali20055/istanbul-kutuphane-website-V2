// Service worker (PWA.md §3). Serwist yerine elle yazılmış küçük bir SW: Next 16 + Turbopack ile
// derleme eklentisi gerektirmez (sapma, Faz 7 raporunda). Sürüm her derlemede değişir.
export const dynamic = 'force-static';

const VERSION = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? `b${Date.now().toString(36)}`;

// Yalın SW tipleri (proje tsconfig'i webworker kütüphanesini yüklemez).
type SwEvent = { waitUntil(p: Promise<unknown>): void; respondWith(r: Promise<Response> | Response): void; request: Request; data: unknown };
type SwScope = { addEventListener(type: string, cb: (e: SwEvent) => void): void; skipWaiting(): Promise<void>; clients: { claim(): Promise<void> } };

const SHELL = ['/', '/katalog', '/katip', '/mekan', '/sahaf', '/ayarlar', '/giris', '/panel', '/panel/ekle', '/manifest.webmanifest', '/icons/icon-192.png', '/icon.svg'];

function sw(version: string, shell: string[]) {
  // Bu fonksiyon metne çevrilip SW olarak sunulur; kapsamı yalnızca kendisidir.
  const PAGES = 'kitaplik-sayfa-' + version;
  const STATIC = 'kitaplik-statik';
  const THUMBS = 'kitaplik-kapak-kucuk';
  const FULL = 'kitaplik-kapak';
  // /tarih 3B sahne verileri (K-62): adres içerik özetini taşır (?v=), dosya hiç değişmez. Bir kez inen veri
  // çevrimdışında ve zayıf bağlantıda da açılır (Faz 15, K-76). Sürüm değişince eski özetler budanarak gider.
  const T3B = 'kitaplik-tarih3b';
  // Kapaklar "opaque" saklanır (bucket'ta CORS yok, A-20): tarayıcı her birini kotada şişirilmiş sayar.
  // Bu yüzden sayıyla sınırlanır; depolama %80'i aşarsa yarıya budanır. Statik dosyalar da budanır.
  const LIMITS: Record<string, number> = { [THUMBS]: 400, [FULL]: 80, [STATIC]: 800, [T3B]: 60 };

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
        try {
          const old = await statics.match(a);
          if (old) {
            // Bu sürümde de kullanılıyor: sona taşı (budama en eskiden, yani önceki sürümlerden başlar)
            await statics.delete(a);
            await statics.put(a, old);
            return;
          }
          const r = await fetch(a);
          if (r.ok) await statics.put(a, r);
        } catch (e) {}
      }),
    );
    await trim(STATIC);
  }

  async function trim(name: string, factor = 1) {
    const max = Math.floor((LIMITS[name] || 0) * factor);
    if (!max) return;
    try {
      const c = await caches.open(name);
      const keys = await c.keys();
      for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
    } catch (e) {}
  }

  // Depolama dolmaya yaklaşırsa kapak önbelleklerini yarıya indir (opaque yanıtlar kotayı hızla tüketir).
  let checking = false;
  async function guardQuota() {
    if (checking || !(navigator.storage && navigator.storage.estimate)) return;
    checking = true;
    try {
      const { usage = 0, quota = 0 } = await navigator.storage.estimate();
      if (quota && usage / quota > 0.8) {
        await trim(FULL, 0.5);
        await trim(THUMBS, 0.5);
        await trim(T3B, 0.5);
      }
    } catch (e) {
    } finally {
      checking = false;
    }
  }

  self_.addEventListener('install', (e) => {
    e.waitUntil(precache());
  });

  self_.addEventListener('activate', (e) => {
    e.waitUntil(
      (async () => {
        for (const k of await caches.keys()) if (k.startsWith('kitaplik-sayfa-') && k !== PAGES) await caches.delete(k);
        // Eski sürümlerin sakladığı işçi başlatıcıları (aşağıda: işçi betikleri SW'ye uğramaz)
        try {
          const st = await caches.open(STATIC);
          for (const r of await st.keys()) if (r.url.includes('/turbopack-worker-')) await st.delete(r);
        } catch (err) {}
        await self_.clients.claim();
      })(),
    );
  });

  self_.addEventListener('message', (e) => {
    if (e.data === 'SKIP_WAITING') self_.skipWaiting();
  });

  // Ağ önce. Ağ 3,5 sn'de yanıt vermezse önbellekteki AYNI sayfa verilir; yoksa ağ beklenmeye devam edilir
  // (yavaş bağlantıda /kitap/<id> yerine katalog açılmasın). Ağ tamamen düşerse çağıran yedeğe geçer.
  async function networkFirst(req: Request, key: string, timeout = 3500) {
    const cache = await caches.open(PAGES);
    const net = fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') cache.put(key, res.clone()).catch(() => {});
      return res;
    });
    const cached = () => cache.match(key).then((h) => h || cache.match(key.split('?')[0]));
    let timer = 0;
    const slow = new Promise<'yavas'>((r) => {
      timer = setTimeout(() => r('yavas'), timeout) as unknown as number;
    });
    try {
      const first = await Promise.race([net, slow]);
      if (first !== 'yavas') return first;
      const hit = await cached();
      return hit || (await net);
    } catch (e) {
      const hit = await cached();
      if (hit) return hit;
      throw e;
    } finally {
      clearTimeout(timer);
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
      // Yalnız görüntünün kendisi (alt=media). Meta isteği (getDownloadURL) önbellekten verilirse kapak
      // değişince eski belirteçli, artık geçersiz bağlantı kaydedilirdi. storage.googleapis.com yolları görüntüdür.
      if (url.hostname === 'firebasestorage.googleapis.com' && url.searchParams.get('alt') !== 'media') return;
      const name = thumb ? THUMBS : FULL;
      e.respondWith(
        (async () => {
          const c = await caches.open(name);
          const hit = await c.match(req);
          // Adres belirteç içerir: kapak değişince adres de değişir. Bu yüzden önbellekteki önce verilir.
          if (hit) return hit;
          try {
            const r = await fetch(req);
            if (r.ok || r.type === 'opaque') {
              // Önbelleğe yazma hatası (kota) yanıtı bozmasın
              c.put(req, r.clone())
                .then(() => trim(name))
                .then(guardQuota)
                .catch(() => {});
            }
            return r;
          } catch (err) {
            return Response.error();
          }
        })(),
      );
      return;
    }

    if (url.origin !== location.origin) return;
    if (url.pathname.startsWith('/api/')) return;
    if (url.pathname === '/sw.js') return;
    // İşçi betikleri SW'ye uğramaz. Turbopack her işçiyi aynı başlatıcı adresinden, farklı `#params=` parçasıyla açar;
    // önbellek eşleşmesi parçayı yok sayar ve saklı yanıtın iç adresi ilk işçinin parametrelerini taşır. Önbellekten
    // verilince her işçi ilk açılanın (zaman şehri) kodunu çalıştırıyordu (Faz 18'de bulundu; bugünkü binalar ve yakın
    // plan işçide değil, ana iş parçacığında kuruluyordu). Dosya değişmez; tarayıcının kendi önbelleği yeter.
    if (req.destination === 'worker' || req.destination === 'sharedworker' || url.pathname.includes('/turbopack-worker-')) return;

    // Değişmez statik dosyalar (/zxing/<sürüm>/: barkod okuyucu WASM, sürüm klasörlü)
    if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/zxing/') || url.pathname.startsWith('/_next/image')) {
      e.respondWith(
        caches.open(STATIC).then(async (c) => {
          const hit = await c.match(req);
          if (hit) return hit;
          const r = await fetch(req);
          if (r.ok) c.put(req, r.clone()).catch(() => {});
          return r;
        }),
      );
      return;
    }

    // 3B sahne verisi: yalnız özetli adres (?v=) önbellekten; özetsiz adres her zaman ağdan (değişebilir)
    if (url.pathname.startsWith('/tarih3d/') && url.searchParams.has('v')) {
      e.respondWith(
        caches.open(T3B).then(async (c) => {
          const hit = await c.match(req);
          if (hit) return hit;
          const r = await fetch(req);
          if (r.ok) {
            c.put(req, r.clone())
              .then(() => trim(T3B))
              .then(guardQuota)
              .catch(() => {});
          }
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
