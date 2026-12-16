import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { qualityCounts } from '@/lib/quality/checks';
import { applyFilters, EMPTY_FILTERS, OWNER_SMART, SMART } from '@/lib/search/facets';

const now = Date.UTC(2026, 11, 16);
const ctx = { shelfIds: new Set(['raf-1']), now };
const book = (id: string, extra: Record<string, unknown>) =>
  toBook(id, {
    title: `KİTAP ${id}`,
    author: 'ALİ VELİ',
    publisher: 'ÖRNEK',
    year: 2000,
    pages: 200,
    size: '13,5x21 cm',
    price: 100,
    description: 'Açıklama',
    categories: ['Mimari'],
    location: 'raf-1',
    imageUrl: 'https://x/y.jpg',
    ...extra,
  }).book;

describe('Ö6: veri kalitesi denetimleri', () => {
  const books = [
    book('tam', {}),
    book('gelecek', { year: 2055 }),
    book('eski', { year: 1200 }),
    book('yilsiz', { year: 0 }),
    book('isbn', { isbn: '9780306406158' }),
    book('isbn-iyi', { isbn: '978-0-306-40615-7' }),
    book('not', { location: '2 ADET VAR' }),
    book('bos', { author: '', publisher: 'YAYINEVİ BİLGİSİ YOK', pages: null, size: '13 x ?', description: 'AÇIKLAMA YOK', categories: [], price: 0 }),
  ];

  it('her denetim doğru kitapları sayar; eksiksiz kayıt hiçbirine takılmaz', () => {
    expect(qualityCounts(books, ctx)).toEqual({
      'yil-supheli': 2,
      'isbn-hatali': 1,
      'konum-notu': 1,
      'yil-yok': 1,
      'yazar-yok': 1,
      'yayinevi-yok': 1,
      'sayfa-yok': 1,
      'ebat-yok': 1,
      'aciklama-yok': 1,
      'konu-yok': 1,
      'fiyat-yok': 1,
    });
    expect(qualityCounts([books[0]], ctx)).toEqual(Object.fromEntries(Object.keys(qualityCounts([], ctx)).map((k) => [k, 0])));
  });

  it('denetimler katalogda süzgeç olarak çalışır ve yalnız sahibin “Bakım” bölümündedir', () => {
    expect(OWNER_SMART).toEqual(expect.arrayContaining(['yil-supheli', 'fiyat-yok', 'kapak-eksik']));
    expect(SMART['yil-supheli']).toBe('Yılı şüpheli');
    const out = applyFilters(books, { ...EMPTY_FILTERS, smart: ['yil-supheli'] }, ctx);
    expect(out.map((b) => b.id).sort()).toEqual(['eski', 'gelecek']);
  });
});
