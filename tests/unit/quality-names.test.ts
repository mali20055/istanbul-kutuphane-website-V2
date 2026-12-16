import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { editDistance, findNameGroups, looseKey, planNameMerge, rewriteAuthors } from '@/lib/quality/names';
import { keyOf } from '@/lib/search/facets';

let n = 0;
const book = (author: string, publisher = 'ÖRNEK YAYINLARI', extra: Record<string, unknown> = {}) =>
  toBook(String(++n), { title: `KİTAP ${n}`, author, publisher, year: 2000, ...extra }).book;

const labels = (gs: ReturnType<typeof findNameGroups>) => gs.map((g) => g.variants.map((v) => v.label));

describe('Ö6: gevşek anahtar', () => {
  it('çift harf, sondaki d/b, Türkçe harf ve noktalama farkını siler', () => {
    expect(looseKey('KOLLEKTİF', 'author')).toBe(looseKey('KOLEKTİF', 'author'));
    expect(looseKey('REŞAD EKREM KOÇU', 'author')).toBe(looseKey('Reşat Ekrem Koçu', 'author'));
    expect(looseKey('RAGIB', 'author')).toBe(looseKey('Ragıp', 'author'));
    expect(looseKey('HALÛK Y. ŞEHSUVAROĞLU', 'author')).toBe('haluk y sehsuvaroglu');
  });
  it('yayınevi ekleri atılır; yalnız ek kalırsa ek korunur', () => {
    expect(looseKey('İLETİŞİM YAYINLARI', 'publisher')).toBe('iletisim');
    expect(looseKey('İletişim Yayınevi', 'publisher')).toBe('iletisim');
    expect(looseKey('ÖRNEK YAYINCILIK LTD. ŞTİ.', 'publisher')).toBe('ornek');
    expect(looseKey('YAYINLARI', 'publisher')).toBe('yayinlari');
  });
  it('editDistance: yer değiştirme bir sayılır, sınırı aşınca erken çıkar', () => {
    expect(editDistance('gulersoy', 'gulersyo', 1)).toBe(1);
    expect(editDistance('everest', 'everst', 1)).toBe(1);
    expect(editDistance('ahmet', 'mehmet', 1)).toBe(2);
  });
});

describe('Ö6: benzer yazım grupları', () => {
  it('yazar: KOLLEKTİF/KOLEKTİF, Reşad/Reşat, kısaltma; çok kitaplı yazım önerilir', () => {
    const books = [
      book('KOLLEKTİF'),
      book('KOLLEKTİF'),
      book('Kollektif'),
      book('KOLEKTİF'),
      book('REŞAD EKREM KOÇU'),
      book('REŞAT EKREM KOÇU'),
      book('R. E. KOÇU'),
      book('ÇELİK GÜLERSOY'),
      book('ÇELİK GÜLERSYO'),
      book('AHMET YILMAZ'),
      book('MEHMET YILMAZ'),
      book('ALİ KAYA'),
      book('ALİ KARA'),
      book('ORHAN YÜCEL'),
      book('ERHAN YÜCEL'),
      book('KEMAL TAHİR'),
      book('CEMAL TAHİR'),
    ];
    const gs = findNameGroups(books, 'author');
    const ls = labels(gs);
    expect(ls).toContainEqual(['KOLLEKTİF', 'KOLEKTİF']);
    const kocu = gs.find((g) => g.variants.some((v) => v.label === 'R. E. KOÇU'))!;
    expect(kocu.variants.map((v) => v.label).sort()).toEqual(['R. E. KOÇU', 'REŞAD EKREM KOÇU', 'REŞAT EKREM KOÇU'].sort());
    expect(kocu.variants.at(-1)!.label).toBe('R. E. KOÇU'); // kısaltma hedef önerilmez
    expect(kocu.reasons).toEqual(expect.arrayContaining(['yazim', 'kisaltma']));
    expect(ls).toContainEqual(expect.arrayContaining(['ÇELİK GÜLERSOY', 'ÇELİK GÜLERSYO']));
    // Farklı kişiler birleştirilmez.
    expect(ls.flat()).not.toContain('AHMET YILMAZ');
    expect(ls.flat()).not.toContain('ALİ KAYA');
    // Adlarda tek harf farkı ayrı kişidir.
    expect(ls.flat()).not.toContain('ORHAN YÜCEL');
    expect(ls.flat()).not.toContain('KEMAL TAHİR');
    // Kollektif grubu 4 kitap: en büyük grup önde.
    expect(gs[0].variants[0].label).toBe('KOLLEKTİF');
    expect(gs[0].variants[0].count).toBe(3);
  });

  it('çok yazarlı kayıtta her kişi ayrı sayılır', () => {
    const gs = findNameGroups([book('M. ÂKİF AYDIN - COŞKUN YILMAZ'), book('MEHMET ÂKİF AYDIN')], 'author');
    expect(labels(gs)).toEqual([['MEHMET ÂKİF AYDIN', 'M. ÂKİF AYDIN']]);
  });

  it('yayınevi: ek farkı ve kısaltma (YKY)', () => {
    const books = [
      book('A', 'İLETİŞİM YAYINLARI'),
      book('A', 'İLETİŞİM YAYINLARI'),
      book('A', 'İLETİŞİM YAYINEVİ'),
      book('A', 'YAPI KREDİ YAYINLARI'),
      book('A', 'YKY'),
      book('A', 'TARİH VAKFI YURT YAYINLARI'),
      book('A', 'METİS'),
      book('A', 'METİS YAYINLARI'),
    ];
    const ls = labels(findNameGroups(books, 'publisher'));
    expect(ls).toContainEqual(['İLETİŞİM YAYINLARI', 'İLETİŞİM YAYINEVİ']);
    expect(ls).toContainEqual(['YAPI KREDİ YAYINLARI', 'YKY']);
    expect(ls).toContainEqual(['METİS YAYINLARI', 'METİS']);
    expect(ls.flat()).not.toContain('TARİH VAKFI YURT YAYINLARI');
  });

  it('grup kimliği sıradan bağımsız ve kararlı', () => {
    const a = findNameGroups([book('KOLLEKTİF'), book('KOLEKTİF')], 'author')[0].id;
    const b = findNameGroups([book('KOLEKTİF'), book('KOLLEKTİF')], 'author')[0].id;
    expect(a).toBe(b);
  });
});

describe('Ö6: birleştirme planı', () => {
  it('ayraçlar korunur, yalnız eşleşen kişi değişir', () => {
    const from = new Set([keyOf('R. E. KOÇU')]);
    expect(rewriteAuthors('R. E. KOÇU - HALDUN HÜREL', from, 'REŞAD EKREM KOÇU')).toBe('REŞAD EKREM KOÇU - HALDUN HÜREL');
    expect(rewriteAuthors('HALDUN HÜREL VE R. E. KOÇU', from, 'REŞAD EKREM KOÇU')).toBe('HALDUN HÜREL VE REŞAD EKREM KOÇU');
    expect(rewriteAuthors('A & r. e. koçu, B', from, 'REŞAD EKREM KOÇU')).toBe('A & REŞAD EKREM KOÇU, B');
  });

  it('birleşince aynı kişi iki kez kalmaz', () => {
    const from = new Set([keyOf('REŞAT EKREM KOÇU'), keyOf('R. E. KOÇU')]);
    expect(rewriteAuthors('REŞAT EKREM KOÇU, R. E. KOÇU', from, 'REŞAD EKREM KOÇU')).toBe('REŞAD EKREM KOÇU');
  });

  it('plan yalnız değişen kitapları içerir; yayınevinde büyük/küçük harf farkı da tek yazıma iner', () => {
    const books = [book('X', 'İLETİŞİM YAYINEVİ'), book('X', 'İletişim Yayınları'), book('X', 'İLETİŞİM YAYINLARI'), book('X', 'CAN YAYINLARI')];
    const plan = planNameMerge(books, 'publisher', new Set([keyOf('İLETİŞİM YAYINEVİ'), keyOf('İLETİŞİM YAYINLARI')]), 'İLETİŞİM YAYINLARI');
    expect(plan.map((p) => [p.before, p.after])).toEqual([
      ['İLETİŞİM YAYINEVİ', 'İLETİŞİM YAYINLARI'],
      ['İletişim Yayınları', 'İLETİŞİM YAYINLARI'],
    ]);
    expect(planNameMerge(books, 'publisher', new Set([keyOf('CAN YAYINLARI')]), '  ')).toEqual([]);
  });

  it('yazar planı çok yazarlı kayıtta yalnız o kişiyi değiştirir', () => {
    const books = [book('KOLEKTİF'), book('ORHAN ERDENEN, KOLEKTİF'), book('ORHAN ERDENEN')];
    const plan = planNameMerge(books, 'author', new Set([keyOf('KOLEKTİF')]), 'KOLLEKTİF');
    expect(plan.map((p) => p.after)).toEqual(['KOLLEKTİF', 'ORHAN ERDENEN, KOLLEKTİF']);
  });
});
