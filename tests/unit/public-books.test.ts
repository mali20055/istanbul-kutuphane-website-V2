import { describe, expect, it } from 'vitest';
import { PUBLIC_CHUNKS, buildChunks, canonical, chunkIds, chunkOf, toPublicRecord } from '@/lib/books/public';
import { toBook } from '@/lib/books/schema';

describe('herkese açık kopya (K-26)', () => {
  it('fiyat, değer, vektör ve bilinmeyen alanlar ziyaretçiye gitmez', () => {
    const r = toPublicRecord({
      title: 'GALATA',
      author: 'X',
      price: 120,
      current_value: 300,
      descriptionEmbedding: [0.1, 0.2],
      androidNot: 'gizli',
      year: 1990,
      description: '',
      categories: ['tarih'],
      tags: [],
      createdAt: { toMillis: () => 1700000000000 },
    });
    expect(r).toEqual({ title: 'GALATA', author: 'X', year: 1990, categories: ['tarih'], createdAt: 1700000000000, hasEmbedding: true });
    expect(JSON.stringify(r)).not.toMatch(/price|current_value|androidNot|0\.1/);
  });

  it('ziyaretçi kaydı aynı Book biçimine dönüşür (fiyat boş)', () => {
    const raw = { title: 'SULTANAHMET', author: 'Y', publisher: 'Z', year: 2001, price: 50, location: 's1', shelfPos: 3, imageUrl: 'https://x/y.jpg', coverSyncStatus: 'synced' };
    const full = toBook('a', raw).book;
    const pub = toBook('a', toPublicRecord(raw)).book;
    expect(pub).toEqual({ ...full, price: null, currentValue: null });
  });

  it('parçalar kararlı ve dengeli; her kitap tek parçada', () => {
    expect(chunkIds()).toHaveLength(PUBLIC_CHUNKS);
    expect(chunkOf('100001')).toBe(chunkOf('100001'));
    const ids = Array.from({ length: 2400 }, (_, i) => String(100000 + i * 7));
    const chunks = buildChunks(ids.map((id) => [id, { title: id }]));
    const sizes = Object.values(chunks).map((c) => Object.keys(c).length);
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(2400);
    expect(Math.max(...sizes)).toBeLessThan(250); // ortalama 150
    expect(Math.min(...sizes)).toBeGreaterThan(80);
  });

  it('canonical anahtar sırasından bağımsız', () => {
    expect(canonical({ b: 1, a: { d: [1, 2], c: 'x' } })).toBe(canonical({ a: { c: 'x', d: [1, 2] }, b: 1 }));
    expect(canonical({ a: 1 })).not.toBe(canonical({ a: 2 }));
  });
});
