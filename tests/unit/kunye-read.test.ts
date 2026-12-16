import { describe, expect, it } from 'vitest';
import { fullTitle, hasUsefulRead, normalizeRead, parseVolume } from '@/lib/kunye/read';

describe('künye okuması: normalizeRead', () => {
  it('sağlaması tutan ISBN kanonik 13 haneye, tutmayan ayrı listeye; tekrar yok', () => {
    const r = normalizeRead({ isbns: ['978-975-08-0012-2', 'ISBN 978 975 08 0012 2', '978 605 360 152 1', 'kısa 123'] });
    expect(r.isbns).toEqual(['9789750800122']);
    expect(r.badIsbns).toEqual(['9786053601521']);
  });

  it('bilinen geçerli ISBN-13 ve ISBN-10', () => {
    // 9789750719387 (geçerli), 0306406152 (geçerli ISBN-10 → 9780306406157)
    const r = normalizeRead({ isbns: ['978-975-07-1938-7', '0-306-40615-2'] });
    expect(r.isbns).toEqual(['9789750719387', '9780306406157']);
    expect(r.badIsbns).toEqual([]);
  });

  it('bir hanesi yanlış okunan ISBN yazılmaz', () => {
    const r = normalizeRead({ isbns: ['9789750719388'] });
    expect(r.isbns).toEqual([]);
    expect(r.badIsbns).toEqual(['9789750719388']);
    expect(hasUsefulRead(r)).toBe(false);
  });

  it('"yok", "-", "bilinmiyor" boş sayılır; yanlış tipler boş kalır', () => {
    const r = normalizeRead({ title: 'yok', publisher: '-', place: 'Bilinmiyor', year: 'x', pages: 'çok', authors: 'yok', confidence: 'kesin' });
    expect(r.title).toBeNull();
    expect(r.publisher).toBeNull();
    expect(r.place).toBeNull();
    expect(r.year).toBeNull();
    expect(r.pages).toBeNull();
    expect(r.authors).toEqual([]);
    expect(r.confidence).toBe('dusuk');
  });

  it('yıl sınırları: matbaa öncesi ve gelecek yıl okunmaz', () => {
    expect(normalizeRead({ year: 1200 }).year).toBeNull();
    expect(normalizeRead({ year: new Date().getFullYear() + 5 }).year).toBeNull();
    expect(normalizeRead({ year: '1. Basım: 1987' }).year).toBe(1987);
  });

  it('ilk basım yılı bu baskıdan sonra olamaz', () => {
    expect(normalizeRead({ year: 1990, firstYear: 2005 }).firstYear).toBeNull();
    expect(normalizeRead({ year: 2005, firstYear: 1990 }).firstYear).toBe(1990);
  });

  it('cilt: rakam ve Roma rakamı', () => {
    expect(parseVolume('II')).toBe(2);
    expect(parseVolume('Cilt IV')).toBe(4);
    expect(parseVolume('3. Cilt')).toBe(3);
    expect(parseVolume(2)).toBe(2);
    expect(parseVolume('yok')).toBeNull();
  });

  it('adın içinde geçen alt başlık tekrar edilmez', () => {
    const r = normalizeRead({ title: 'Bizans: Bir Ortaçağ İmparatorluğu', subtitle: 'Bir Ortaçağ İmparatorluğu' });
    expect(r.subtitle).toBeNull();
    expect(fullTitle(r)).toBe('Bizans: Bir Ortaçağ İmparatorluğu');
    expect(fullTitle(normalizeRead({ title: 'Galata', subtitle: 'Bir Semtin Hikâyesi' }))).toBe('Galata: Bir Semtin Hikâyesi');
  });

  it('yazar listesi: dizi ya da virgüllü metin, tekrarsız', () => {
    expect(normalizeRead({ authors: 'Doğan Kuban, Zeynep Ahunbay ve Doğan Kuban' }).authors).toEqual(['Doğan Kuban', 'Zeynep Ahunbay']);
    expect(normalizeRead({ authors: ['  Halil   İnalcık ', ''] }).authors).toEqual(['Halil İnalcık']);
  });

  it('nesne olmayan girdi boş okuma verir', () => {
    expect(hasUsefulRead(normalizeRead(null))).toBe(false);
    expect(hasUsefulRead(normalizeRead('metin'))).toBe(false);
    expect(normalizeRead({ isKunye: 'evet' }).isKunye).toBe(false);
  });
});
