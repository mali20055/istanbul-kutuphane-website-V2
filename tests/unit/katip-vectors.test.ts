import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { cleanDescription, embedText, rrfMerge, textHash } from '@/lib/katip/vectors';
import { nearestQueryBody, parseNearest } from '@/lib/server/vectors';

describe('Kâtip vektör yardımcıları (K-21)', () => {
  it('"AÇIKLAMA YOK" ve boş açıklama gömülmez', () => {
    expect(cleanDescription('  açıklama yok ')).toBe('');
    expect(cleanDescription(undefined)).toBe('');
    expect(embedText('BAŞLIK', 'AÇIKLAMA YOK', 'aciklama')).toBe('');
    expect(embedText('BAŞLIK', ' Metin ', 'aciklama')).toBe('Metin');
    expect(embedText(' BAŞLIK ', 'Metin', 'ad+aciklama')).toBe('BAŞLIK\nMetin');
  });

  it('hash, script tarafındaki Node crypto ile aynı (ilk 16 hane)', async () => {
    const t = 'Boğaziçi yalıları üzerine *italik* bir açıklama';
    expect(await textHash(t)).toBe(createHash('sha256').update(t, 'utf8').digest('hex').slice(0, 16));
  });

  it('sıra füzyonu: iki listede de olan öne geçer, tek listedekiler korunur', () => {
    const out = rrfMerge([{ ids: ['a', 'b', 'c'] }, { ids: ['c', 'd'] }]);
    expect(out[0]).toBe('c');
    expect(new Set(out)).toEqual(new Set(['a', 'b', 'c', 'd']));
    expect(rrfMerge([{ ids: ['x', 'y'] }])).toEqual(['x', 'y']);
  });

  it('findNearest gövdesi: book_vectors, COSINE, vektör tipi', () => {
    const body = nearestQueryBody([0.5, -1], 7);
    const fn = body.structuredQuery.findNearest;
    expect(body.structuredQuery.from).toEqual([{ collectionId: 'book_vectors' }]);
    expect(fn.distanceMeasure).toBe('COSINE');
    expect(fn.limit).toBe(7);
    expect(fn.queryVector.mapValue.fields.__type__).toEqual({ stringValue: '__vector__' });
    expect(fn.queryVector.mapValue.fields.value.arrayValue.values).toEqual([{ doubleValue: 0.5 }, { doubleValue: -1 }]);
  });

  it('runQuery yanıtı: sıra korunur, belgesiz satırlar atlanır', () => {
    const json = [
      { readTime: 'x' },
      { document: { name: 'projects/p/databases/(default)/documents/book_vectors/100042', fields: { mesafe: { doubleValue: 0.12 } } } },
      { document: { name: 'projects/p/databases/(default)/documents/book_vectors/abc' } },
    ];
    expect(parseNearest(json)).toEqual([
      { id: '100042', mesafe: 0.12 },
      { id: 'abc', mesafe: null },
    ]);
    expect(parseNearest({ error: 1 })).toEqual([]);
  });
});
