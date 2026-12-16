// Ziyaretçi kataloğu CDN'den (Paket C): REST çözücü, sayfalı okuma, birleştirme, biçim doğrulama, fark,
// kaynak seçimi ve istemci kaynağının önbellek/ağ sırası.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG_VERSION, diffPart, parseCatalog } from '@/lib/books/catalog-payload';
import { buildChunks } from '@/lib/books/public';
import { catalogSource, decodeFields, decodeValue, listCollection, readPublicCatalog, type FsValue } from '@/lib/server/public-catalog';
import { toBook } from '@/lib/books/schema';
import { toShelf } from '@/lib/shelves/schema';

// JS değeri → Firestore REST değeri (testte sahte sunucu yanıtı kurmak için)
function enc(v: unknown): FsValue {
  if (v === null) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, enc(x)])) } };
}
const doc = (col: string, id: string, data: Record<string, unknown>) => ({
  name: `projects/p/databases/(default)/documents/${col}/${id}`,
  fields: (enc(data) as { mapValue: { fields: Record<string, FsValue> } }).mapValue.fields,
});

describe('Firestore REST çözücü', () => {
  it('bütün değer türleri düz JS olur', () => {
    expect(decodeValue({ nullValue: null })).toBeNull();
    expect(decodeValue({ booleanValue: false })).toBe(false);
    expect(decodeValue({ integerValue: '1700000000000' })).toBe(1700000000000);
    expect(decodeValue({ doubleValue: 2.5 })).toBe(2.5);
    expect(decodeValue({ doubleValue: 'NaN' })).toBeNaN();
    expect(decodeValue({ timestampValue: '2026-12-16T10:00:00.123Z' })).toBe('2026-12-16T10:00:00.123Z');
    expect(decodeValue({ stringValue: '' })).toBe('');
    expect(decodeValue({ geoPointValue: { latitude: 41 } })).toEqual({ latitude: 41, longitude: 0 });
    expect(decodeValue({ arrayValue: {} })).toEqual([]);
    expect(decodeValue({ mapValue: {} })).toEqual({});
    // Bilinmeyen türler (bayt) gönderilmez
    expect(decodeFields({ a: { bytesValue: 'AAAA' }, b: { stringValue: 'x' } })).toEqual({ b: 'x' });
    expect(decodeValue({ arrayValue: { values: [{ bytesValue: 'AA' }, { integerValue: '3' }] } })).toEqual([3]);
  });

  it('zaman damgası istemcinin dönüştürücüsünde milisaniyeye döner', () => {
    const shelf = toShelf('s1', decodeFields({ code: { stringValue: 'A1-1' }, hallId: { stringValue: 'h' }, updatedAt: { timestampValue: '2026-12-16T10:00:00.000Z' } }));
    expect(shelf.updatedAt).toBe(Date.parse('2026-12-16T10:00:00.000Z'));
  });
});

describe('sunucu okuması', () => {
  const src = { base: 'https://firestore.test/v1/projects/p/databases/(default)/documents' };

  it('sayfaları sonuna kadar izler', async () => {
    const calls: string[] = [];
    const fake = (async (url: string) => {
      calls.push(url);
      const page2 = url.includes('pageToken=');
      return new Response(
        JSON.stringify(page2 ? { documents: [doc('shelves', 'b', { code: 'B' })] } : { documents: [doc('shelves', 'a', { code: 'A' })], nextPageToken: 'x y' }),
      );
    }) as unknown as typeof fetch;
    const rows = await listCollection(src, 'shelves', undefined, fake);
    expect(rows.map((r) => r.id)).toEqual(['a', 'b']);
    expect(calls[1]).toContain('pageToken=x%20y');
  });

  it('parçalar birleşir, fiyat zaten yok; biri başarısızsa hepsi başarısız', async () => {
    const chunks = buildChunks([
      ['k1', { title: 'Galata', price: 100, createdAt: 1700000000000 }],
      ['k2', { title: 'Pera', current_value: 5 }],
    ]);
    const store: Record<string, ReturnType<typeof doc>[]> = {
      books_public: Object.entries(chunks)
        .filter(([, items]) => Object.keys(items).length)
        .map(([id, items]) => doc('books_public', id, { items, count: Object.keys(items).length })),
      halls: [doc('halls', 'h1', { name: 'Salon', plan: '{"v":1}' })],
      shelves: [doc('shelves', 's1', { code: 'A1-1', hallId: 'h1' })],
    };
    const fake = (async (url: string) => {
      const col = url.split('/documents/')[1].split('?')[0];
      return new Response(JSON.stringify({ documents: store[col] }));
    }) as unknown as typeof fetch;
    const cat = await readPublicCatalog(src, undefined, fake);
    expect(cat.v).toBe(CATALOG_VERSION);
    expect(Object.keys(cat.books).sort()).toEqual(['k1', 'k2']);
    expect(cat.books.k1).toEqual({ title: 'Galata', createdAt: 1700000000000 });
    expect(JSON.stringify(cat)).not.toMatch(/price|current_value/);
    expect(toBook('k1', cat.books.k1).book.title).toBe('Galata');
    expect(cat.halls.h1.plan).toBe('{"v":1}');
    expect(cat.shelves.s1.code).toBe('A1-1');

    const failing = (async (url: string) =>
      url.includes('/halls') ? new Response('yasak', { status: 403 }) : new Response(JSON.stringify({ documents: [] }))) as unknown as typeof fetch;
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(readPublicCatalog(src, undefined, failing)).rejects.toThrow('halls okunamadı');
    err.mockRestore();
  });

  it('kaynak: canlı proje REST, emülatör yalnız demo- projesiyle, örnek veride yok', () => {
    expect(catalogSource({ NODE_ENV: 'production', NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'istanbulkutuphane' })?.base).toBe(
      'https://firestore.googleapis.com/v1/projects/istanbulkutuphane/databases/(default)/documents',
    );
    expect(catalogSource({ NODE_ENV: 'production' })).toBeNull();
    // Canlı proje kimliği emülatör adresiyle birleşmez
    expect(catalogSource({ NODE_ENV: 'production', NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'istanbulkutuphane', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })?.base).toMatch(
      /^https:\/\/firestore\.googleapis\.com/,
    );
    expect(catalogSource({ NODE_ENV: 'production', NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-x', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })?.base).toBe(
      'http://127.0.0.1:8080/v1/projects/demo-x/databases/(default)/documents',
    );
    expect(catalogSource({ NODE_ENV: 'development', NEXT_PUBLIC_DATA_SOURCE: 'emulator', NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'istanbulkutuphane' })?.base).toBe(
      'http://127.0.0.1:8080/v1/projects/demo-istanbulkutuphane/databases/(default)/documents',
    );
    expect(catalogSource({ NODE_ENV: 'development', NEXT_PUBLIC_DATA_SOURCE: 'fixture', NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'istanbulkutuphane' })).toBeNull();
  });
});

describe('taşıma biçimi', () => {
  it('tanınmayan biçim reddedilir, bozuk kayıtlar atlanır', () => {
    expect(parseCatalog(null)).toBeNull();
    expect(parseCatalog({ v: 999, books: {}, halls: {}, shelves: {} })).toBeNull();
    expect(parseCatalog({ v: CATALOG_VERSION, books: [], halls: {}, shelves: {} })).toBeNull();
    const p = parseCatalog({ v: CATALOG_VERSION, at: 5, books: { a: { title: 'A' }, b: 'bozuk', c: null }, halls: {}, shelves: {} });
    expect(p?.books).toEqual({ a: { title: 'A' } });
    expect(p?.at).toBe(5);
  });

  it('fark: eklenen, değişen, kalkan; değişmeyen listeye girmez', () => {
    const known = new Map<string, Record<string, unknown>>();
    const first = { a: { t: 1 }, b: { t: 2 } };
    expect(diffPart(known, first).map((c) => `${c.type}:${c.id}`)).toEqual(['added:a', 'added:b']);
    // Aynı kopya yeniden verilirse (aynı nesneler) değişiklik yok, metin karşılaştırması da yapılmaz
    expect(diffPart(known, first)).toEqual([]);
    // Yenileme: yeni nesneler, içerik aynıysa değişiklik sayılmaz
    expect(diffPart(known, { a: { t: 1 }, b: { t: 3 }, c: { t: 4 } }).map((c) => `${c.type}:${c.id}`)).toEqual(['modified:b', 'added:c']);
    expect(diffPart(known, { a: { t: 1 }, b: { t: 3 }, c: { t: 4 } })).toEqual([]);
    expect(diffPart(known, { c: { t: 4 } }).map((c) => `${c.type}:${c.id}`)).toEqual(['removed:a', 'removed:b']);
  });
});

describe('istemci kaynağı', () => {
  const payload = (title: string) => ({ v: CATALOG_VERSION, at: 1, books: { k1: { title } }, halls: { h1: { name: 'Salon' } }, shelves: {} });
  let stored: Response | null = null;

  beforeEach(() => {
    vi.resetModules();
    stored = null;
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('caches', {
      open: async () => ({
        match: async () => stored?.clone() ?? undefined,
        put: async (_: string, r: Response) => {
          stored = r;
        },
      }),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('önce önbellekteki kopya, sonra ağdan gelen fark; üç depo tek istek', async () => {
    stored = new Response(JSON.stringify(payload('Eski')));
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(payload('Yeni'))));
    vi.stubGlobal('fetch', fetchMock);
    const { cdnSource } = await import('@/lib/books/cdn-source');
    const books: { changes: { type: string; id: string; data?: Record<string, unknown> }[]; fromCache: boolean }[] = [];
    const halls: typeof books = [];
    cdnSource('books').direct((s) => books.push(s), () => {});
    cdnSource('halls').direct((s) => halls.push(s), () => {});
    await vi.waitFor(() => expect(books.length).toBe(2));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(books[0]).toMatchObject({ fromCache: true, changes: [{ type: 'added', id: 'k1', data: { title: 'Eski' } }] });
    expect(books[1]).toMatchObject({ fromCache: false, changes: [{ type: 'modified', id: 'k1', data: { title: 'Yeni' } }] });
    expect(halls.at(-1)).toMatchObject({ fromCache: false, changes: [] });
    await vi.waitFor(() => expect(stored).not.toBeNull());
  });

  it('kenar önbelleği eski kopya verdiyse (STALE) bir kez daha sorar, değişen yerine oturur', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    try {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify(payload('Eski')), { headers: { 'x-vercel-cache': 'STALE' } }))
        .mockResolvedValueOnce(new Response(JSON.stringify(payload('Taze')), { headers: { 'x-vercel-cache': 'STALE' } }))
        .mockResolvedValue(new Response(JSON.stringify(payload('Fazla'))));
      vi.stubGlobal('fetch', fetchMock);
      const { cdnSource } = await import('@/lib/books/cdn-source');
      const snaps: { changes: { type: string; data?: Record<string, unknown> }[] }[] = [];
      cdnSource('books').direct((s) => snaps.push(s), () => {});
      await vi.waitFor(() => expect(snaps.length).toBe(1));
      await vi.advanceTimersByTimeAsync(4000);
      await vi.waitFor(() => expect(snaps.length).toBe(2));
      expect(snaps[1].changes).toMatchObject([{ type: 'modified', data: { title: 'Taze' } }]);
      // İkinci yanıt da STALE olsa bile döngü yok
      await vi.advanceTimersByTimeAsync(10_000);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('ağ yok, önbellek yok: hata; yeniden abone olunca yeniden dener', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 502 })));
    const { cdnSource } = await import('@/lib/books/cdn-source');
    const errors: Error[] = [];
    const unsub = cdnSource('books').direct(() => {}, (e) => errors.push(e));
    await vi.waitFor(() => expect(errors.length).toBe(1));
    unsub();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(payload('Var')))));
    const snaps: unknown[] = [];
    cdnSource('books').direct((s) => snaps.push(s), () => {});
    await vi.waitFor(() => expect(snaps.length).toBe(1));
  });

  it('çevrimiçi, uç nokta bozuk, kopya yok: eski yola dönüş bildirilir; çevrimdışıyken bildirilmez', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 502 })));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { cdnSource, onCatalogFailure } = await import('@/lib/books/cdn-source');
    const failures: Error[] = [];
    const off = onCatalogFailure((e) => failures.push(e));
    const errors: Error[] = [];
    const unsub = cdnSource('books').direct(() => {}, (e) => errors.push(e));
    await vi.waitFor(() => expect(errors.length).toBe(1));
    expect(failures.map((e) => e.message)).toEqual(['Katalog alınamadı (502)']);
    unsub();
    // Çevrimdışı: Firebase paketi de inemez, geçiş yok; yalnız hata (bağlantı gelince yeniden denenir)
    vi.stubGlobal('navigator', { onLine: false });
    const errors2: Error[] = [];
    cdnSource('books').direct(() => {}, (e) => errors2.push(e));
    await vi.waitFor(() => expect(errors2.length).toBe(1));
    expect(failures.length).toBe(1);
    off();
  });

  it('ağ düşerse elde kopya kalır, hata verilmez', async () => {
    stored = new Response(JSON.stringify(payload('Önbellek')));
    vi.stubGlobal('navigator', { onLine: false });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { cdnSource } = await import('@/lib/books/cdn-source');
    const snaps: { fromCache: boolean }[] = [];
    const errors: Error[] = [];
    cdnSource('books').direct((s) => snaps.push(s), (e) => errors.push(e));
    await vi.waitFor(() => expect(snaps.length).toBe(1));
    await new Promise((r) => setTimeout(r, 10));
    expect(snaps[0].fromCache).toBe(true);
    expect(errors).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
