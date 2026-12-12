// Geri çağırma (recall) iyileştirmeleri: "kitap bendeyse mutlaka çıksın".
import { describe, expect, it } from 'vitest';
import { toBook, type Book } from '@/lib/books/schema';
import { queryGroups, SearchEngine } from '@/lib/search/engine';
import { stems } from '@/lib/search/stem';

const mk = (id: string, title: string, extra: Record<string, unknown> = {}) => toBook(id, { title, author: 'X', publisher: 'Y', year: 2000, ...extra }).book;

const BOOKS: Book[] = [
  mk('yali', 'BOĞAZİÇİ YALILARI'),
  mk('yali2', 'YALI HAYATI'),
  mk('sokak', 'İSTANBUL SOKAK ADLARI'),
  mk('kitap', 'KİTAP SARAYI'),
  mk('sultanahmet', 'SULTANAHMET CAMİİ'),
  mk('sultan-ahmet', 'SULTAN AHMET KÜLLİYESİ'),
  mk('bogaz-ici', 'BOĞAZ İÇİ KÖYLERİ'),
  mk('xix', 'XIX. YÜZYILDA İSTANBUL'),
  mk('19', '19. YÜZYIL İSTANBUL HAYATI'),
  mk('isbn', 'GALATA', { isbn: '978-975-08-1234-5', year: 1985 }),
  mk('evliya', 'EVLİYA ÇELEBİ SEYAHATNAMESİ', { author: 'EVLİYA ÇELEBİ' }),
  mk('evlilik', 'OSMANLIDA EVLİLİK'),
  mk('kasri', 'KASR-I HÜMAYUN'),
  mk('kasri2', 'KASRI HÜMAYUN'),
  mk('istanbulun', "İSTANBUL'UN FETHİ"),
  mk('istanbul-fethi', 'İSTANBUL FETHİ'),
  mk('yurt', 'YURT GEZİLERİ'),
  mk('galata1985', 'PERA', { year: 1985 }),
];

const engine = new SearchEngine();
engine.addAll(BOOKS);
const ids = (q: string) => new Set(engine.search(q).ids);

describe('stems', () => {
  it('ekleri katman katman atar, ünsüz yumuşamasını geri alır', () => {
    expect(stems('yalilariyla')).toContain('yali');
    expect(stems('yalilarinin')).toContain('yali');
    expect(stems('kitabi')).toEqual(expect.arrayContaining(['kitab', 'kitap']));
    expect(stems('sokagindaki')).toEqual(expect.arrayContaining(['sokag', 'sokak']));
    expect(stems('istanbulda')).toContain('istanbul');
  });
  it('kısa ve sayılı terimlere dokunmaz', () => {
    expect(stems('yali')).toEqual([]);
    expect(stems('1985')).toEqual([]);
  });
});

describe('queryGroups', () => {
  it('kesmeli kelimede ek yok sayılır', () => {
    expect(queryGroups("istanbul'un")).toEqual([[['istanbul'], ['istanbulun']]]);
  });
  it('ISBN tek belirteç olur', () => {
    expect(queryGroups('978-975-08-1234-5')).toEqual([[['9789750812345']]]);
  });
  it('Roma rakamı ve yıl alternatifleri', () => {
    expect(queryGroups('xix')).toEqual([[['xix'], ['19']]]);
    expect(queryGroups('1985')).toEqual([[['1985'], ['y1985']]]);
  });
});

describe('geri çağırma', () => {
  it('çekimli yazılan kelime kökünden bulunur', () => {
    const r = ids('yalılarıyla');
    expect(r.has('yali')).toBe(true);
    expect(r.has('yali2')).toBe(true);
    expect(ids('sokağındaki').has('sokak')).toBe(true);
    expect(ids('kitabı').has('kitap')).toBe(true);
    expect(ids('yurdu').has('yurt')).toBe(true);
  });
  it('yazılan biçim kitaplıkta geçiyorsa kök eklenmez (evliya → evlilik gelmez)', () => {
    const r = ids('evliya');
    expect(r.has('evliya')).toBe(true);
    expect(r.has('evlilik')).toBe(false);
  });
  it('bitişik ↔ ayrı yazım', () => {
    expect(ids('sultanahmet').has('sultan-ahmet')).toBe(true);
    expect(ids('sultan ahmet').has('sultanahmet')).toBe(true);
    expect(ids('boğaziçi').has('bogaz-ici')).toBe(true);
    expect(ids('boğaz içi').has('yali')).toBe(true);
  });
  it('kesmeli sorgu, kesmesiz adı da bulur', () => {
    const r = ids("istanbul'un fethi");
    expect(r.has('istanbulun')).toBe(true);
    expect(r.has('istanbul-fethi')).toBe(true);
  });
  it('tireli sorgu, bitişik yazılmışı da bulur', () => {
    const r = ids('kasr-ı hümayun');
    expect(r.has('kasri')).toBe(true);
    expect(r.has('kasri2')).toBe(true);
  });
  it('Roma rakamı ↔ Arap rakamı her iki yönde', () => {
    expect(ids('xix yüzyıl').has('19')).toBe(true);
    expect(ids('xix yüzyıl').has('xix')).toBe(true);
    expect(ids('19 yüzyıl').has('xix')).toBe(true);
  });
  it('ISBN (tireli ya da tiresiz) ve yayın yılı', () => {
    expect(ids('978-975-08-1234-5').has('isbn')).toBe(true);
    expect(ids('9789750812345').has('isbn')).toBe(true);
    const y = ids('1985');
    expect(y.has('isbn')).toBe(true);
    expect(y.has('galata1985')).toBe(true);
    expect(y.has('yali')).toBe(false);
  });
  it('temel doğruluk kümesi korunur (truth ⊆ sonuç)', () => {
    for (const q of ['istanbul', 'bogazici', 'yali', 'sultan', 'kasr', 'evliya celebi', 'xix']) {
      const r = ids(q);
      for (const id of engine.truth(q)) expect(r.has(id), `${q} → ${id}`).toBe(true);
    }
  });
});
