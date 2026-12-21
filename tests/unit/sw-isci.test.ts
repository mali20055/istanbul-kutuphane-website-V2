// Servis çalışanı ve işçi betikleri (K-80). Turbopack her Web Worker'ı aynı başlatıcı adresinden, farklı
// `#params=` parçasıyla açar. Önbellek eşleşmesi parçayı yok saydığı için SW başlatıcıyı önbellekten verirse
// her işçi ilk açılanın kodunu çalıştırır. Bu yüzden işçi istekleri SW'ye hiç uğramamalı.
import { describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/sw.js/route';

type Olay = { waitUntil(p: Promise<unknown>): void; respondWith(r: unknown): void; request: Request };

async function kur(sakli: string[] = []) {
  const dinleyici: Record<string, (e: Olay) => void> = {};
  const silinen: string[] = [];
  const kayitlar = new Map<string, Request[]>();
  kayitlar.set('kitaplik-statik', sakli.map((u) => new Request(u)));
  const caches = {
    keys: async () => [...kayitlar.keys()],
    delete: async () => true,
    open: async (ad: string) => ({
      keys: async () => kayitlar.get(ad) ?? [],
      delete: async (r: Request) => {
        silinen.push(r.url);
        return true;
      },
      match: async () => undefined,
      put: async () => {},
    }),
  };
  const self_ = {
    addEventListener: (t: string, cb: (e: Olay) => void) => {
      dinleyici[t] = cb;
    },
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  };
  const govde = await GET().text();
  new Function('self', 'caches', 'location', 'fetch', govde)(self_, caches, { origin: 'https://ornek.test' }, vi.fn(async () => new Response('x')));
  return { dinleyici, silinen };
}

function istek(yol: string, destination: string) {
  const request = new Request('https://ornek.test' + yol);
  Object.defineProperty(request, 'destination', { value: destination });
  const respondWith = vi.fn();
  return { olay: { request, respondWith, waitUntil: vi.fn() } as Olay, respondWith };
}

describe('servis çalışanı ve işçiler', () => {
  it('işçi başlatıcısı önbellekten verilmez (parçası ne olursa olsun)', async () => {
    const { dinleyici } = await kur();
    for (const [yol, hedef] of [
      ['/_next/static/chunks/turbopack-worker-ab12cd.js#params=yakin', 'worker'],
      ['/_next/static/chunks/turbopack-worker-ab12cd.js#params=zaman', 'worker'],
      ['/_next/static/chunks/baska-isci.js', 'worker'],
      ['/_next/static/chunks/turbopack-worker-ab12cd.js', ''],
    ] as const) {
      const { olay, respondWith } = istek(yol, hedef);
      dinleyici.fetch(olay);
      expect(respondWith, yol).not.toHaveBeenCalled();
    }
  });

  it('sıradan statik dosya yine önbellekten verilir', async () => {
    const { dinleyici } = await kur();
    const { olay, respondWith } = istek('/_next/static/chunks/sayfa-12ab.js', 'script');
    dinleyici.fetch(olay);
    expect(respondWith).toHaveBeenCalledTimes(1);
  });

  it('etkinleşince eski sürümlerin sakladığı işçi başlatıcıları silinir, öbürleri kalır', async () => {
    const { dinleyici, silinen } = await kur([
      'https://ornek.test/_next/static/chunks/turbopack-worker-ab12cd.js',
      'https://ornek.test/_next/static/chunks/sayfa-12ab.js',
    ]);
    let bitti: Promise<unknown> = Promise.resolve();
    dinleyici.activate({ waitUntil: (p) => (bitti = p), respondWith: vi.fn(), request: new Request('https://ornek.test/') });
    await bitti;
    expect(silinen).toEqual(['https://ornek.test/_next/static/chunks/turbopack-worker-ab12cd.js']);
  });
});
