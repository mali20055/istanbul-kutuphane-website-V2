import { describe, expect, it } from 'vitest';
import { extractJsonObjects, isTransient, withRetry } from '@/lib/server/gemini';

const noSleep = { sleep: async () => {} };

describe('isTransient', () => {
  it('429 ve 5xx geçicidir, 400/401/404 değildir', () => {
    expect(isTransient({ status: 429 })).toBe(true);
    expect(isTransient({ status: 503 })).toBe(true);
    expect(isTransient({ status: 500 })).toBe(true);
    expect(isTransient({ status: 400 })).toBe(false);
    expect(isTransient({ status: 401 })).toBe(false);
    expect(isTransient({ status: 404 })).toBe(false);
  });
  it('ağ kopmaları geçicidir', () => {
    expect(isTransient(new TypeError('fetch failed'))).toBe(true);
    expect(isTransient(new Error('read ECONNRESET'))).toBe(true);
    expect(isTransient(new Error('Invalid JSON'))).toBe(false);
  });
});

describe('withRetry', () => {
  it('geçici hatada yeniden dener ve başarır', async () => {
    let n = 0;
    const v = await withRetry(async () => {
      if (++n < 3) throw Object.assign(new Error('busy'), { status: 503 });
      return 'tamam';
    }, noSleep);
    expect(v).toBe('tamam');
    expect(n).toBe(3);
  });
  it('kalıcı hatada hemen bırakır', async () => {
    let n = 0;
    await expect(
      withRetry(async () => {
        n++;
        throw Object.assign(new Error('bad'), { status: 400 });
      }, noSleep),
    ).rejects.toThrow('bad');
    expect(n).toBe(1);
  });
  it('deneme sınırında son hatayı fırlatır', async () => {
    let n = 0;
    await expect(
      withRetry(async () => {
        n++;
        throw Object.assign(new Error('still busy'), { status: 429 });
      }, { ...noSleep, tries: 3 }),
    ).rejects.toThrow('still busy');
    expect(n).toBe(3);
  });
});

describe('extractJsonObjects', () => {
  it('JSON Lines', () => {
    const t = '{"type":"giris","metin":"Merhaba"}\n{"type":"oneri","id":"1","neden":"a"}\n';
    expect(extractJsonObjects(t)).toHaveLength(2);
  });
  it('kod bloğu içindeki dizi', () => {
    const t = '```json\n[{"type":"oneri","id":"1","neden":"x"},{"type":"oneri","id":"2","neden":"y"}]\n```';
    expect(extractJsonObjects(t).map((o) => o.id)).toEqual(['1', '2']);
  });
  it('dizge içindeki süslü parantez ve kaçış', () => {
    const t = '{"type":"oneri","id":"7","neden":"Kapakta {Galata} yazıyor, \\"tırnak\\" da var"}';
    const [o] = extractJsonObjects(t);
    expect(o.neden).toBe('Kapakta {Galata} yazıyor, "tırnak" da var');
  });
  it('yarım kalan son nesneyi atlar', () => {
    const t = '{"type":"oneri","id":"1","neden":"tam"}\n{"type":"oneri","id":"2","ned';
    expect(extractJsonObjects(t).map((o) => o.id)).toEqual(['1']);
  });
});
