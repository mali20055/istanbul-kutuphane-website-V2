import { afterEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('KATIP_ZIYARETCI_SAATLIK', '3');
vi.stubEnv('KATIP_ZIYARETCI_GUNLUK', '5');
vi.stubEnv('KATIP_ZIYARETCI_GENEL_GUNLUK', '4');
vi.stubEnv('KATIP_BILET_ANAHTARI', 'deneme-anahtari');
const { HttpError, identify, limitPick, limitQuestion } = await import('@/lib/server/auth');
const { issueTicket, verifyTicket, sameOrigin, sharedIncrement, hashKey } = await import('@/lib/server/limits');

const req = (ip: string, token = '') =>
  new Request('http://x/api/katip/genislet', { method: 'POST', headers: { 'x-forwarded-for': `${ip}, 10.0.0.1`, ...(token ? { authorization: `Bearer ${token}` } : {}) } });

const status = async (f: () => Promise<void>) => {
  try {
    await f();
    return 200;
  } catch (e) {
    return e instanceof HttpError ? e.status : 500;
  }
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Kâtip ziyaretçi sınırları (K-26)', () => {
  it('belirteçsiz istek ziyaretçidir, IP ile tanınır', async () => {
    expect(await identify(req('1.2.3.4'))).toEqual({ owner: false, key: 'ip:1.2.3.4' });
  });

  it('geçersiz belirteç hata vermez, ziyaretçi sayılır', async () => {
    const c = await identify(req('1.2.3.4', 'bozuk-belirtec'));
    expect(c.owner).toBe(false);
  });

  it('ziyaretçi başına saatlik sınır, sonra site geneli günlük tavan', async () => {
    const a = await identify(req('5.5.5.5'));
    const got = [];
    for (let i = 0; i < 3; i++) got.push(await status(() => limitQuestion(a)));
    expect(got).toEqual([200, 200, 200]);
    expect(await status(() => limitQuestion(a))).toBe(429); // saatlik 3
    const b = await identify(req('6.6.6.6'));
    expect(await status(() => limitQuestion(b))).toBe(200); // genel: 4. soru
    expect(await status(() => limitQuestion(b))).toBe(429); // genel tavan 4 doldu
  });
});

describe('seçim bileti ve köken (H14)', () => {
  it('bilet aynı soru için geçerli, başka soru ya da süresi geçmiş bilet geçersiz', () => {
    const t = issueTicket('Galata kulesi', 1_000_000);
    expect(verifyTicket(t, '  galata   KULESI ', 1_000_000 + 60_000)).toBeNull(); // ı ≠ i: farklı soru
    expect(verifyTicket(t, 'galata kulesi', 1_000_000 + 60_000)).toBeTruthy();
    expect(verifyTicket(t, 'beyoğlu', 1_000_000 + 60_000)).toBeNull();
    expect(verifyTicket(t, 'galata kulesi', 1_000_000 + 16 * 60_000)).toBeNull();
    expect(verifyTicket('1.abc', 'galata kulesi', 0)).toBeNull();
    expect(verifyTicket(undefined, 'galata kulesi')).toBeNull();
  });

  it('ziyaretçi seçim adımı bilet ister; bilet başına en çok 3 çağrı', async () => {
    const v = await identify(req('7.7.7.7'));
    expect(await status(() => limitPick(v, 'soru', undefined))).toBe(403);
    const t = issueTicket('soru');
    const got = [];
    for (let i = 0; i < 4; i++) got.push(await status(() => limitPick(v, 'soru', t)));
    expect(got).toEqual([200, 200, 200, 429]);
  });

  it('başka siteden gelen istek reddedilir, aynı köken ve kökensiz geçer', () => {
    const r = (origin?: string) => new Request('https://kitaplik.example/api/katip/sec', { method: 'POST', headers: { host: 'kitaplik.example', ...(origin ? { origin } : {}) } });
    expect(sameOrigin(r('https://kitaplik.example'))).toBe(true);
    expect(sameOrigin(r())).toBe(true);
    expect(sameOrigin(r('https://kotu.example'))).toBe(false);
  });
});

describe('paylaşılan sayaç (Upstash REST)', () => {
  it('yapılandırılmamışsa null döner (bellekteki sayaca düşülür)', async () => {
    expect(await sharedIncrement('x', 1000)).toBeNull();
  });

  it('yapılandırılmışsa INCR + PEXPIRE gönderir, IP özetlenir; hata olursa null', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'tkn');
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify([{ result: 7 }, { result: 1 }]), { status: 200 });
    });
    expect(await sharedIncrement('abc', 60_000, 120_000)).toBe(7);
    expect(calls[0].url).toBe('https://redis.example/pipeline');
    expect(calls[0].body).toEqual([
      ['INCR', 'katip:abc:2'],
      ['PEXPIRE', 'katip:abc:2', '60000'],
    ]);
    expect(hashKey('ip:1.2.3.4')).not.toContain('1.2.3.4');
    vi.stubGlobal('fetch', async () => new Response('x', { status: 500 }));
    expect(await sharedIncrement('abc', 60_000)).toBeNull();
    vi.unstubAllEnvs();
  });
});
