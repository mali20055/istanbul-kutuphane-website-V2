import { describe, expect, it } from 'vitest';
import { daysSince, serializeDocs, serializeValue } from '@/lib/backup/serialize';
import { asVector } from '@/lib/backend/types';

class FakeTimestamp {
  constructor(private ms: number) {}
  toDate() {
    return new Date(this.ms);
  }
}
class FakeVector {
  constructor(private v: number[]) {}
  toArray() {
    return this.v;
  }
}

describe('Ö7: yedek biçimi (scripts/backup.mjs ile aynı)', () => {
  it('Timestamp → { __type: timestamp, value: ISO }', () => {
    expect(serializeValue(new FakeTimestamp(Date.UTC(2026, 11, 16)))).toEqual({ __type: 'timestamp', value: '2026-12-16T00:00:00.000Z' });
  });

  it('vektörler yedeğe alınmaz, boyutu yazılır (Firestore VectorValue ve fixture işareti)', () => {
    expect(serializeValue(new FakeVector([0.1, 0.2, 0.3]))).toEqual({ __type: 'vector', dimensions: 3, omitted: true });
    expect(serializeValue(asVector([1, 2]))).toEqual({ __type: 'vector', dimensions: 2, omitted: true });
  });

  it('bilinmeyen alanlar, iç içe nesneler ve diziler olduğu gibi kalır', () => {
    const raw = {
      title: 'İSTANBUL',
      price: 120,
      eskiAndroidAlani: { a: [1, 'x', null], b: true },
      createdAt: null,
      bos: undefined,
      bozuk: Number.NaN,
    };
    expect(serializeValue(raw)).toEqual({
      title: 'İSTANBUL',
      price: 120,
      eskiAndroidAlani: { a: [1, 'x', null], b: true },
      createdAt: null,
      bos: null,
      bozuk: null,
    });
  });

  it('belge listesi kimlikle anahtarlanır ve JSON’a çevrilebilir', () => {
    const out = serializeDocs([
      ['1', { title: 'A', updatedAt: new FakeTimestamp(0) }],
      ['2', { title: 'B', descriptionEmbedding: new FakeVector(new Array(768).fill(0)) }],
    ]);
    expect(Object.keys(out)).toEqual(['1', '2']);
    const json = JSON.parse(JSON.stringify(out)) as Record<string, Record<string, unknown>>;
    expect(json['2'].descriptionEmbedding).toEqual({ __type: 'vector', dimensions: 768, omitted: true });
  });

  it('daysSince: gün sayısı, bozuk ya da boş tarih null', () => {
    const now = Date.UTC(2026, 11, 16, 12);
    expect(daysSince('2026-12-16T00:00:00Z', now)).toBe(0);
    expect(daysSince('2026-11-15T12:00:00Z', now)).toBe(31);
    expect(daysSince(null, now)).toBeNull();
    expect(daysSince('dün', now)).toBeNull();
  });
});
