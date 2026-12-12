import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { collectionName, normalizeCollection, orderCollections } from '@/lib/books/collections';
import { toPublicRecord } from '@/lib/books/public';

describe('koleksiyon (K-28)', () => {
  it('alanı olmayan, boş ya da metin olmayan kayıt İstanbul sayılır', () => {
    expect(toBook('a', { title: 'X' }).book.collection).toBe('istanbul');
    expect(toBook('a', { title: 'X', collection: '  ' }).book.collection).toBe('istanbul');
    expect(toBook('a', { title: 'X', collection: 5 }).book.collection).toBe('istanbul');
  });
  it('kayıtlı anahtar okunur, büyük harf/boşluk farkı yok sayılır', () => {
    expect(toBook('a', { title: 'X', collection: 'boyut' }).book.collection).toBe('boyut');
    expect(normalizeCollection(' Boyut ')).toBe('boyut');
  });
  it('bilinmeyen anahtar kaybolmaz, adı olduğu gibi gösterilir', () => {
    expect(toBook('a', { title: 'X', collection: 'sahaf-dizisi' }).book.collection).toBe('sahaf-dizisi');
    expect(collectionName('sahaf-dizisi')).toBe('sahaf-dizisi');
    expect(collectionName('hasan-ali-yucel')).toBe('Hasan Ali Yücel Klasikleri');
  });
  it('sıra: kayıt defterindekiler önce, bilinmeyenler sonra', () => {
    expect(orderCollections(['zeta', 'boyut', 'istanbul'])).toEqual(['istanbul', 'boyut', 'zeta']);
  });
  it('herkese açık kopya koleksiyonu taşır', () => {
    expect(toPublicRecord({ title: 'X', collection: 'imaj', price: 5 })).toMatchObject({ collection: 'imaj' });
  });
});
