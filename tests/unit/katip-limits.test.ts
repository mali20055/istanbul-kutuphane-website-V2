import { describe, expect, it, vi } from 'vitest';

vi.stubEnv('KATIP_ZIYARETCI_SAATLIK', '3');
vi.stubEnv('KATIP_ZIYARETCI_GUNLUK', '5');
vi.stubEnv('KATIP_ZIYARETCI_GENEL_GUNLUK', '4');
const { HttpError, identify, limitQuestion } = await import('@/lib/server/auth');

const req = (ip: string, token = '') =>
  new Request('http://x/api/katip/genislet', { method: 'POST', headers: { 'x-forwarded-for': `${ip}, 10.0.0.1`, ...(token ? { authorization: `Bearer ${token}` } : {}) } });

const status = (f: () => void) => {
  try {
    f();
    return 200;
  } catch (e) {
    return e instanceof HttpError ? e.status : 500;
  }
};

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
    expect([1, 2, 3].map(() => status(() => limitQuestion(a)))).toEqual([200, 200, 200]);
    expect(status(() => limitQuestion(a))).toBe(429); // saatlik 3
    const b = await identify(req('6.6.6.6'));
    expect(status(() => limitQuestion(b))).toBe(200); // genel: 4. soru
    expect(status(() => limitQuestion(b))).toBe(429); // genel tavan 4 doldu
  });
});
