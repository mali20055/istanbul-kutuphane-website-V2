import { describe, expect, it } from 'vitest';
import { formatSize, parseArchive, parseCrossref, parseDimensions, parseGoogleList, parseOpenLibrary, plainText, yearOf } from '@/lib/isbn-lookup/sources';
import { mergeCandidates } from '@/lib/isbn-lookup/merge';
import { allowedCoverUrl } from '@/lib/isbn-lookup/cover-hosts';
import { normalizeIsbn } from '@/lib/books/mutations-shared';

const ISBN = '9789750719387';

describe('yardımcılar', () => {
  it('yıl metinden çıkar, saçma yıl atılır', () => {
    expect(yearOf('2005-03-01')).toBe(2005);
    expect(yearOf('March 1998')).toBe(1998);
    expect(yearOf('3000')).toBeNull();
    expect(yearOf(1923)).toBe(1923);
  });
  it('ebat koleksiyon yazımında', () => {
    expect(formatSize(21, 13.5)).toBe('13,5x21 cm');
    expect(parseDimensions('21 x 13.5 x 2 centimeters')).toBe('13,5x21 cm');
    expect(parseDimensions('8.5 x 5.5 x 1 inches')).toBe('14x21,5 cm');
    expect(parseDimensions('24 cm')).toBe('');
  });
  it('HTML açıklama düz metin olur', () => expect(plainText('<p>Bir <b>kent</b>&amp;deniz</p><p>İkinci</p>')).toBe('Bir kent&deniz\n\nİkinci'));
  it('ISBN kayıt biçimi', () => {
    expect(normalizeIsbn('0-14-044913-2')).toBe('9780140449136');
    expect(normalizeIsbn('978-0-14-044913-6')).toBe('9780140449136');
    expect(normalizeIsbn('  ')).toBe('');
    expect(normalizeIsbn('12-34')).toBe('12-34');
  });
});

describe('Google Books', () => {
  const list = {
    items: [
      {
        id: 'abc',
        volumeInfo: {
          title: 'İstanbul',
          subtitle: 'Hatıralar ve Şehir',
          authors: ['Orhan Pamuk'],
          publisher: 'Yapı Kredi Yayınları',
          publishedDate: '2003',
          pageCount: 360,
          industryIdentifiers: [{ type: 'ISBN_13', identifier: ISBN }],
          imageLinks: { thumbnail: 'http://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1&edge=curl' },
          dimensions: { height: '21.00 cm', width: '13.50 cm' },
        },
      },
      // Serbest aramada çıkan başka bir kitap: ISBN tutmuyor, alınmaz.
      { id: 'zzz', volumeInfo: { title: 'Başka', industryIdentifiers: [{ type: 'ISBN_13', identifier: '9780140449136' }] } },
    ],
  };
  it('alanlar ve kapak', () => {
    const [c, ...rest] = parseGoogleList(list, ISBN);
    expect(rest).toHaveLength(0);
    expect(c).toMatchObject({ title: 'İstanbul', subtitle: 'Hatıralar ve Şehir', authors: ['Orhan Pamuk'], publisher: 'Yapı Kredi Yayınları', year: 2003, pages: 360, size: '13,5x21 cm' });
    expect(c.coverUrl).toBe('https://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1');
  });
  it('boş yanıt', () => expect(parseGoogleList({ totalItems: 0 }, ISBN)).toEqual([]));
});

describe('Open Library', () => {
  it('data + details birleşir', () => {
    const k = `ISBN:${ISBN}`;
    const c = parseOpenLibrary(
      { [k]: { title: 'Istanbul', authors: [{ name: 'Orhan Pamuk' }], publishers: [{ name: 'YKY' }], publish_date: '2003', cover: { large: 'https://covers.openlibrary.org/b/id/1-L.jpg' } } },
      { [k]: { details: { number_of_pages: 360, physical_dimensions: '21 x 13.5 x 2 centimeters', description: { value: 'Anılar.' }, languages: [{ key: '/languages/tur' }] } } },
      ISBN,
    );
    expect(c).toMatchObject({ title: 'Istanbul', publisher: 'YKY', year: 2003, pages: 360, size: '13,5x21 cm', description: 'Anılar.', language: 'tr' });
  });
  it('bulunamadı', () => expect(parseOpenLibrary({}, {}, ISBN)).toBeNull());
});

describe('Crossref ve Internet Archive', () => {
  it('yalnız kitap türü ve ISBN tutan', () => {
    const r = parseCrossref(
      {
        message: {
          items: [
            { type: 'book', title: ['Bizans İstanbulu'], author: [{ given: 'Ayşe', family: 'Yılmaz' }], publisher: 'Ege', issued: { 'date-parts': [[2010]] }, ISBN: ['978-975-07-1938-7'] },
            { type: 'journal-article', title: ['Makale'], ISBN: [ISBN] },
          ],
        },
      },
      ISBN,
    );
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ title: 'Bizans İstanbulu', authors: ['Ayşe Yılmaz'], year: 2010 });
  });
  it('archive', () => {
    const r = parseArchive({ response: { docs: [{ identifier: 'ist1', title: 'İstanbul', creator: ['A', 'B'], publisher: 'X', year: '1950' }] } });
    expect(r[0]).toMatchObject({ authors: ['A', 'B'], year: 1950, coverUrl: 'https://archive.org/services/img/ist1' });
  });
});

describe('birleştirme', () => {
  const base = { subtitle: '', description: '', language: '', thumbUrl: null, link: null, size: '', pages: null, coverUrl: null };
  it('aynı baskı tek kartta, eksikler tamamlanır', () => {
    const out = mergeCandidates([
      { ...base, ref: 'openlibrary:1', sources: ['openlibrary'], title: 'Istanbul', authors: [], publisher: 'YKY', year: 2003, pages: 360 },
      { ...base, ref: 'google:1', sources: ['google'], title: 'İstanbul', authors: ['Orhan Pamuk'], publisher: 'Yapı Kredi Yayınları', year: 2003, coverUrl: 'https://x' },
      { ...base, ref: 'google:2', sources: ['google'], title: 'İstanbul', authors: ['Orhan Pamuk'], publisher: 'İletişim', year: 2010 },
    ]);
    // YKY ↔ Yapı Kredi birbirini içermez: ayrı kalırlar; 2010 baskısı da ayrı.
    expect(out.map((c) => c.ref).sort()).toEqual(['google:1', 'google:2', 'openlibrary:1']);
    const same = mergeCandidates([
      { ...base, ref: 'openlibrary:1', sources: ['openlibrary'], title: 'Istanbul', authors: [], publisher: 'Yapı Kredi', year: 2003, pages: 360 },
      { ...base, ref: 'google:1', sources: ['google'], title: 'İstanbul', authors: ['Orhan Pamuk'], publisher: 'Yapı Kredi Yayınları', year: 2003, coverUrl: 'https://x' },
    ]);
    expect(same).toHaveLength(1);
    expect(same[0]).toMatchObject({ sources: ['google', 'openlibrary'], authors: ['Orhan Pamuk'], pages: 360, coverUrl: 'https://x' });
  });
});

describe('kapak aracısı yalnız izinli sunucular', () => {
  it.each([
    ['https://books.google.com/books/content?id=a', true],
    ['https://covers.openlibrary.org/b/id/1-L.jpg', true],
    ['https://ia800300.us.archive.org/x.jpg', true],
    ['http://books.google.com/x', false],
    ['https://evil.com/books.google.com', false],
    ['https://books.google.com.evil.com/x', false],
    ['https://user:p@covers.openlibrary.org/x', false],
    ['https://169.254.169.254/', false],
  ])('%s', (u, ok) => expect(!!allowedCoverUrl(u)).toBe(ok));
});
