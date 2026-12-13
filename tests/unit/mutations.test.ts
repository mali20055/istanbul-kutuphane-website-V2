import { describe, expect, it } from 'vitest';
import { diffBook, type BookInput } from '@/lib/books/mutations';

const base: BookInput = {
  title: 'GALATA', author: 'X', publisher: 'Y', year: 1990, pages: 200, size: '', price: 100, currentValue: null,
  description: '', location: '', tags: ['imzalı'], topics: ['semt'], collection: 'istanbul', isbn: '',
};

describe('diffBook (yalnız değişen alanlar, Firestore adlarıyla)', () => {
  it('değişiklik yoksa boş', () => expect(diffBook(base, { ...base })).toEqual({}));
  it('sadece dokunulan alan yazılır', () => expect(diffBook(base, { ...base, pages: 400 })).toEqual({ pages: 400 }));
  it('alan adları eşlenir: current_value, categories', () => {
    expect(diffBook(base, { ...base, currentValue: 250, topics: ['semt', 'mimari'] })).toEqual({ current_value: 250, categories: ['semt', 'mimari'] });
  });
  it('yıl silinirse eski kayıtlarla uyumlu 0 yazılır', () => expect(diffBook(base, { ...base, year: null })).toEqual({ year: 0 }));
  it('yeni kitapta tüm alanlar yazılır', () => expect(Object.keys(diffBook(null, base)).sort()).toEqual(
    ['author', 'categories', 'collection', 'current_value', 'description', 'isbn', 'location', 'pages', 'price', 'publisher', 'size', 'tags', 'title', 'year'],
  ));
});
