import { describe, expect, it } from 'vitest';
import { coercionReport, sizeClassOf, splitAuthors, toBook, toMillis } from '@/lib/books/schema';
import sample from '@/tests/fixtures/books.sample.json';

describe('toBook', () => {
  it('asla hata fırlatmaz: null, dizi, sayı, bozuk tipler', () => {
    for (const bad of [null, undefined, 42, 'x', [], { title: 5, year: 'abc', categories: 'Mimari', createdAt: {} }]) {
      expect(() => toBook('id1', bad)).not.toThrow();
    }
    const { book, coerced } = toBook('id1', { title: 5, year: 'abc', categories: 'Mimari', createdAt: {} });
    expect(book.id).toBe('id1');
    expect(book.title).toBe('5');
    expect(book.year).toBeNull();
    expect(book.topics).toEqual(['Mimari']);
    expect(coerced).toEqual(expect.arrayContaining(['title', 'year', 'topics', 'createdAt']));
  });

  it('boşlukları temizler, BÜYÜK HARF’i korur', () => {
    const { book } = toBook('x', { title: '  ÖRNEK  ÇİFT   BOŞLUK ', author: 'KOLLEKTİF ' });
    expect(book.title).toBe('ÖRNEK ÇİFT BOŞLUK');
    expect(book.author).toBe('KOLLEKTİF');
  });

  it('bilinen "boş" değerleri temizler ve sayar', () => {
    const { book, coerced } = toBook('x', {
      title: 'A',
      publisher: 'YAYINEVİ BİLGİSİ YOK',
      description: 'AÇIKLAMA YOK',
      pages: 'Açıklama Yok',
      year: 0,
    });
    expect(book.publisher).toBe('');
    expect(book.description).toBe('');
    expect(book.pages).toBeNull();
    expect(book.year).toBeNull();
    expect(coerced).toEqual(expect.arrayContaining(['publisher', 'description', 'pages', 'year']));
  });

  it('gelecek yılı sessizce değiştirmez (A-14)', () => {
    expect(toBook('x', { title: 'A', year: 2055 }).book.year).toBe(2055);
  });

  it('açıklamada paragrafları korur', () => {
    const { book } = toBook('x', { title: 'A', description: '  Bir *iki*.\n\nÜç.  ' });
    expect(book.description).toBe('Bir *iki*.\n\nÜç.');
  });

  it('Firestore alan adlarını eşler: current_value, categories, location', () => {
    const { book } = toBook('x', { title: 'A', current_value: 12.5, categories: ['Mimari', '', 'Mimari'], location: '2 ADET VAR' });
    expect(book.currentValue).toBe(12.5);
    expect(book.topics).toEqual(['Mimari']);
    expect(book.location).toBe('2 ADET VAR');
    expect(book.tags).toEqual([]);
  });

  it('belge kimliği her zaman esas', () => {
    expect(toBook('doc-1', { title: 'A' }).book.id).toBe('doc-1');
    expect(toBook('doc-1', { title: 'A', id: 'baska' }).book.id).toBe('doc-1');
  });

  it('kapak durumu: failed veya boş URL → missing', () => {
    expect(toBook('x', { title: 'A', imageUrl: 'https://x/y.jpg', coverSyncStatus: 'synced' }).book.coverStatus).toBe('ok');
    expect(toBook('x', { title: 'A', imageUrl: 'https://x/y.jpg', coverSyncStatus: 'failed' }).book.coverStatus).toBe('missing');
    expect(toBook('x', { title: 'A', imageUrl: '' }).book.coverStatus).toBe('missing');
    expect(toBook('x', { title: 'A', imageUrl: 'https://x/y.jpg', coverSyncStatus: 'pending' }).book.coverStatus).toBe('pending');
  });

  it('descriptionEmbedding okunmaz, sadece varlığı not edilir', () => {
    const { book } = toBook('x', { title: 'A', descriptionEmbedding: { _values: [0.1, 0.2] } });
    expect(book.hasEmbedding).toBe(true);
    expect(JSON.stringify(book)).not.toContain('0.1');
  });

  it('örnek fixture’ın tamamı dönüşür ve zorlama raporu üretir', () => {
    const results = sample.books.map((b) => toBook(String(b.id), b));
    expect(results).toHaveLength(sample.books.length);
    const report = coercionReport(results);
    expect(report.publisher).toBe(1);
    expect(report.pages).toBe(2); // "Açıklama Yok" + 96.4
    expect(report.description).toBe(1);
  });
});

describe('toMillis', () => {
  it('Timestamp, saniye, ms, ISO, serileştirilmiş yedek biçimi', () => {
    expect(toMillis({ toMillis: () => 5 })).toBe(5);
    expect(toMillis({ seconds: 10, nanoseconds: 0 })).toBe(10_000);
    expect(toMillis(1763500000000)).toBe(1763500000000);
    expect(toMillis(1763500000)).toBe(1763500000000);
    expect(toMillis('2026-03-01T10:00:00.000Z')).toBe(Date.parse('2026-03-01T10:00:00.000Z'));
    expect(toMillis({ __type: 'timestamp', value: '2026-03-01T10:00:00.000Z' })).toBe(Date.parse('2026-03-01T10:00:00.000Z'));
    expect(toMillis(null)).toBeNull();
    expect(toMillis('tarih değil')).toBeNull();
  });
});

describe('splitAuthors / sizeClassOf', () => {
  it('yazar ayraçları', () => {
    expect(splitAuthors('M. ÂKİF AYDIN - COŞKUN YILMAZ')).toEqual(['M. ÂKİF AYDIN', 'COŞKUN YILMAZ']);
    expect(splitAuthors('A, B & C')).toEqual(['A', 'B', 'C']);
    expect(splitAuthors('ÖRNEK YAZAR VE ÖRNEK EDİTÖR')).toEqual(['ÖRNEK YAZAR', 'ÖRNEK EDİTÖR']);
    expect(splitAuthors('KOLLEKTİF')).toEqual(['KOLLEKTİF']);
    expect(splitAuthors('')).toEqual([]);
  });
  it('ebat sınıfı', () => {
    expect(sizeClassOf('11x17 cm')).toBe('cep');
    expect(sizeClassOf('13,5x19,5 cm')).toBe('orta');
    expect(sizeClassOf('13.5x21 cm')).toBe('orta');
    expect(sizeClassOf('23x30 cm')).toBe('buyuk');
    expect(sizeClassOf('31x31 cm')).toBe('album');
    expect(sizeClassOf('')).toBeNull();
  });
});
