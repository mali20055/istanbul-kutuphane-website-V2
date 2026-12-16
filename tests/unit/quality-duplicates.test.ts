import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { dismissedFrom, findDuplicates, planFill, titleKey } from '@/lib/quality/duplicates';

const book = (id: string, title: string, author: string, extra: Record<string, unknown> = {}) =>
  toBook(id, { title, author, publisher: 'ÖRNEK YAYINLARI', year: 2000, ...extra }).book;

describe('Ö5: olası çift kayıtlar', () => {
  it('aynı ad ve yazar: kesin; büyük/küçük harf, noktalama ve Türkçe harf farkı önemsiz', () => {
    const gs = findDuplicates([
      book('1', 'İSTANBUL: BİR ŞEHRİN HAFIZASI', 'ÇELİK ÇAĞLAR'),
      book('2', 'İstanbul - Bir Şehrin Hafızası', 'Çelik Çağlar'),
      book('3', 'BAŞKA KİTAP', 'ÇELİK ÇAĞLAR'),
    ]);
    expect(gs).toEqual([{ id: '1|2', level: 'kesin', why: ['aynı ad', 'aynı yazar'], ids: ['1', '2'] }]);
  });

  it('aynı ad, farklı yazar: çift değil ("İSTANBUL" adlı iki ayrı kitap)', () => {
    expect(findDuplicates([book('1', 'İSTANBUL', 'ORHAN PAMUK'), book('2', 'İSTANBUL', 'İLBER ORTAYLI')])).toEqual([]);
  });

  it('yazar yazımı farklı (KOLLEKTİF/KOLEKTİF sayılmaz, Reşad/Reşat aynı kişi)', () => {
    const gs = findDuplicates([book('1', 'İSTANBUL ANSİKLOPEDİSİ', 'REŞAD EKREM KOÇU'), book('2', 'İSTANBUL ANSİKLOPEDİSİ', 'REŞAT EKREM KOÇU')]);
    expect(gs[0].level).toBe('kesin');
    // Kollektif "yazar yok" sayılır: olası.
    const k = findDuplicates([book('1', 'BOĞAZİÇİ ALBÜMÜ', 'KOLLEKTİF'), book('2', 'BOĞAZİÇİ ALBÜMÜ', 'HALDUN HÜREL')]);
    expect(k[0].level).toBe('olasi');
    expect(k[0].why).toContain('birinde yazar yok');
    // Yazarı belirsiz kayıt yılı ya da yayınevi tutmazsa eşleşmez (aynı adlı başka kitaplar gruplanmasın).
    expect(findDuplicates([book('1', 'BOĞAZİÇİ ALBÜMÜ', 'KOLLEKTİF', { year: 1990 }), book('2', 'BOĞAZİÇİ ALBÜMÜ', 'HALDUN HÜREL', { year: 2004 })])).toEqual([]);
    expect(
      findDuplicates([
        book('1', 'İSTANBUL', 'KOLLEKTİF'),
        book('2', 'İSTANBUL', 'ORHAN PAMUK', { publisher: 'YKY' }),
        book('3', 'İSTANBUL', 'İLBER ORTAYLI', { publisher: 'TİMAŞ' }),
      ]).map((g) => g.ids),
    ).toEqual([]);
  });

  it('ciltler ayrı kitaptır (rakam ve Roma rakamı)', () => {
    expect(findDuplicates([book('1', 'DÜNDEN BUGÜNE İSTANBUL ANSİKLOPEDİSİ 1', 'KOLLEKTİF'), book('2', 'DÜNDEN BUGÜNE İSTANBUL ANSİKLOPEDİSİ 2', 'KOLLEKTİF')])).toEqual([]);
    expect(findDuplicates([book('1', 'OSMANLI MİMARİSİ CİLT II', 'A B'), book('2', 'OSMANLI MİMARİSİ CİLT III', 'A B')])).toEqual([]);
  });

  it('yılları farklı: olası (ayrı baskı olabilir); aynı ISBN: kesin', () => {
    const y = findDuplicates([book('1', 'BEYOĞLU', 'ALİ VELİ', { year: 1990 }), book('2', 'BEYOĞLU', 'ALİ VELİ', { year: 2005 })]);
    expect(y[0].level).toBe('olasi');
    const i = findDuplicates([
      book('1', 'BEYOĞLU KİTABI', 'ALİ VELİ', { isbn: '9780306406157' }),
      book('2', 'BAMBAŞKA AD', 'KİMSE', { isbn: '978-0-306-40615-7' }),
    ]);
    // Aynı ISBN, farklı ad: olası (ad başka yazılmış ya da ISBN yanlış girilmiş).
    expect(i).toEqual([{ id: '1|2', level: 'olasi', why: ['aynı ISBN', 'adları farklı (biri yanlış girilmiş olabilir)'], ids: ['1', '2'] }]);
    const same = findDuplicates([
      book('1', 'BEYOĞLU KİTABI', 'ALİ VELİ', { isbn: '9780306406157', year: 1990 }),
      book('2', 'BEYOĞLU KİTABI', 'KİMSE', { isbn: '9780306406157', year: 2001 }),
    ]);
    expect(same[0].level).toBe('kesin');
  });

  it('tek harf yazım hatası: olası', () => {
    const gs = findDuplicates([book('1', 'BİR ZAMANLAR BEYOĞLU', 'SELİM ŞAHİN'), book('2', 'BİR ZAMANLAR BEYOGLUU', 'SELİM ŞAHİN')]);
    expect(gs).toHaveLength(1);
    expect(gs[0].level).toBe('olasi');
    expect(gs[0].why).toContain('adı çok benzer');
  });

  it('üç kayıt tek grupta; "ayrı kitaplar" işareti grubu dağıtır', () => {
    const books = [book('1', 'GALATA', 'X Y'), book('2', 'GALATA', 'X Y'), book('3', 'GALATA', 'X Y')];
    expect(findDuplicates(books)[0].ids).toEqual(['1', '2', '3']);
    const raws: Record<string, Record<string, unknown>> = { '1': { notDuplicateOf: ['2', '3'] }, '2': { notDuplicateOf: ['3'] } };
    expect(findDuplicates(books, dismissedFrom((id) => raws[id]))).toEqual([]);
  });

  it('koleksiyonu farklı kayıtlar karşılaştırılmaz', () => {
    expect(findDuplicates([book('1', 'GALATA', 'X Y'), book('2', 'GALATA', 'X Y', { collection: 'boyut' })])).toEqual([]);
  });

  it('titleKey', () => {
    expect(titleKey('  İSTANBUL’UN  “SESLERİ”! ')).toBe('istanbul un sesleri');
  });
});

describe('Ö5: birleştirmede boş alanları tamamlama', () => {
  it('yalnız tutulan kayıtta boş olanlar dolar; geçersiz ISBN ve gerçek olmayan raf taşınmaz', () => {
    const keep = book('1', 'GALATA', 'X Y', { publisher: '', pages: null, isbn: '', location: '' });
    const drop = book('2', 'GALATA', 'X Y', { publisher: 'İLETİŞİM', pages: 320, isbn: '123', location: 'raf-a', categories: ['Mimari'], tags: ['imzalı'] });
    const p = planFill(keep, drop, new Set(['raf-a']));
    expect(p.fill.map((f) => [f.firestore, f.value])).toEqual([
      ['publisher', 'İLETİŞİM'],
      ['pages', 320],
      ['location', 'raf-a'],
    ]);
    expect(p.topics).toEqual(['Mimari']);
    expect(p.tags).toEqual(['imzalı']);
    expect(planFill(keep, drop, new Set()).fill.map((f) => f.field)).not.toContain('location');
  });
});
