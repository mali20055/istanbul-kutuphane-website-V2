import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { buildWishIndex, byIsbn, byName, readOf, wishHits, wishOwned, type SahafInfo } from '@/lib/sahaf/check';
import { cleanWish, toWish } from '@/lib/wishlist/schema';
import { searchWishes } from '@/lib/wishlist/match';

const mk = (id: string, title: string, author: string, publisher: string, extra: Record<string, unknown> = {}) =>
  toBook(id, { title, author, publisher, year: 2000, ...extra }).book;
const info = (i: Partial<SahafInfo>): SahafInfo => ({ title: '', subtitle: '', authors: [], publisher: '', year: null, ...i });

// Geçerli ISBN'ler (sağlama hanesi tutar)
const ISBN_GALATA = '9789750800122';
const ISBN_YENI = '9780306406157';
const ISBN_BASKA = '9789754587470';

const BOOKS = [
  mk('a', 'BİZANS İSTANBULU', 'DOĞAN KUBAN', 'TARİH VAKFI YURT YAYINLARI', { year: 2004 }),
  mk('b', 'OSMANLI İSTANBULU', 'DOĞAN KUBAN', 'TARİH VAKFI YURT YAYINLARI', { year: 2004 }),
  mk('d', 'GALATA', 'ROBERT MANTRAN', 'KÜLTÜR YAYINLARI', { year: 1998, isbn: ISBN_GALATA, location: 'A1-1' }),
  mk('e', 'YARIMBURGAZ MAĞARASI', 'MEHMET ÖZDOĞAN', 'EGE YAYINLARI', { year: 2011 }),
  mk('h1', 'BOĞAZİÇİ YALILARI', 'SEDAT HAKKI ELDEM', 'VEHBİ KOÇ VAKFI', { year: 1993 }),
  mk('h2', 'BOĞAZİÇİ YALILARI', 'SEDAT HAKKI ELDEM', 'VEHBİ KOÇ VAKFI', { year: 1993, location: 'B2-1' }),
  mk('p', 'BEŞ ŞEHİR', 'AHMET HAMDİ TANPINAR', 'DERGAH YAYINLARI', { year: 2001, isbn: ISBN_BASKA }),
  mk('s1', 'İSTANBUL SEMTLERİ', 'MEHMET ZEKİ PAKALIN', 'X', { year: 1990 }),
  mk('s2', 'İSTANBUL SEMTLERİ VE SOKAKLARI', 'MEHMET ZEKİ PAKALIN', 'Y', { year: 1991 }),
];
const idx = buildMatchIndex(BOOKS);

describe('sahaf modu: kitaplıkta var mı?', () => {
  it('ISBN kayıtlıysa kesin var', () => {
    expect(byIsbn(ISBN_GALATA, idx)).toEqual(['d']);
    expect(byIsbn(ISBN_YENI, idx)).toEqual([]);
  });

  it('ISBN kayıtlı değil ama ad ve yazar tutuyor: adıyla var, ISBN kayda yazılabilir', () => {
    const r = byName(ISBN_YENI, [info({ title: 'Yarımburgaz Mağarası', authors: ['Mehmet Özdoğan'], publisher: 'Ege Yayınları', year: 2011 })], idx);
    expect(r?.kind).toBe('adiyla');
    if (r?.kind !== 'adiyla') return;
    expect(r.ids).toEqual(['e']);
    expect(r.writeIsbn).toBe(ISBN_YENI);
    expect(r.otherIsbn).toBe(false);
  });

  it('kayıtta başka ISBN varsa (başka baskı) ISBN yazılmaz, işaretlenir', () => {
    const r = byName(ISBN_YENI, [info({ title: 'Beş Şehir', authors: ['Ahmet Hamdi Tanpınar'], publisher: 'Dergah', year: 2001 })], idx);
    expect(r?.kind).toBe('adiyla');
    if (r?.kind !== 'adiyla') return;
    expect(r.ids).toEqual(['p']);
    expect(r.writeIsbn).toBeNull();
    expect(r.otherIsbn).toBe(true);
  });

  it('aynı eserin iki nüshası birlikte döner', () => {
    const r = byName(ISBN_YENI, [info({ title: 'Boğaziçi Yalıları', authors: ['Sedat Hakkı Eldem'], publisher: 'Vehbi Koç Vakfı', year: 1993 })], idx);
    expect(r?.kind).toBe('adiyla');
    if (r?.kind === 'adiyla') expect(new Set(r.ids)).toEqual(new Set(['h1', 'h2']));
  });

  it('emin olunamıyorsa benzerler listelenir, "yok" denmez', () => {
    const r = byName(ISBN_YENI, [info({ title: 'İstanbul Semtleri Sözlüğü', authors: ['M. Z. Pakalın'] })], idx);
    expect(r?.kind).toBe('benzer');
    if (r?.kind === 'benzer') expect(r.candidates.map((c) => c.id)).toEqual(['s1', 's2']);
  });

  it('ad tutmuyorsa "eşleşmedi" (kaynaktaki bilgiyle birlikte)', () => {
    const r = byName(ISBN_YENI, [info({ title: 'Kuantum Bilgisayarlar', authors: ['Ayşe Yılmaz'] })], idx);
    expect(r?.kind).toBe('eslesmedi');
    expect(r?.info.title).toBe('Kuantum Bilgisayarlar');
  });

  it('kaynak hiç bilgi vermediyse sonuç yok (ekran ad yazma kutusunu açar)', () => {
    expect(byName(ISBN_YENI, [], idx)).toBeNull();
    expect(byName(ISBN_YENI, [info({ title: '  ' })], idx)).toBeNull();
  });

  it('birden çok kaynak baskısından en güçlü eşleşme seçilir', () => {
    const r = byName(ISBN_YENI, [info({ title: 'Mağara kazıları üzerine' }), info({ title: 'Yarımburgaz Mağarası', authors: ['Özdoğan, Mehmet'] })], idx);
    expect(r?.kind).toBe('adiyla');
    if (r?.kind === 'adiyla') expect(r.info.title).toBe('Yarımburgaz Mağarası');
  });

  it('kaynak bilgisi künye okumasına çevrilir', () => {
    const r = readOf(ISBN_YENI, info({ title: 'A', subtitle: 'B', authors: ['C'], publisher: 'D', year: 1999 }));
    expect(r).toMatchObject({ title: 'A', subtitle: 'B', authors: ['C'], publisher: 'D', year: 1999, isbns: [ISBN_YENI], badIsbns: [] });
  });
});

describe('aranan kitaplar', () => {
  const wishes = [
    toWish('w1', { title: 'Yahya Kemal: Aziz İstanbul', author: 'Yahya Kemal Beyatlı', isbn: ISBN_YENI, createdAt: 2 }),
    toWish('w2', { title: 'İstanbul Kitabı', author: 'Ziya Osman Saba', year: '1952', createdAt: 1 }),
    toWish('w3', { title: '', author: 'adsız kayıt' }),
  ];
  const widx = buildWishIndex(wishes);

  it('belge okunur ve temizlenir', () => {
    expect(wishes[1].year).toBe(1952);
    expect(wishes[2].title).toBe('(adsız)');
    expect(wishes[0].authors).toEqual(['Yahya Kemal Beyatlı']);
    expect(cleanWish({ title: '  Beş   Şehir ', author: ' ', publisher: '', year: null, isbn: '0-306-40615-2', note: ' not ' })).toEqual({
      title: 'Beş Şehir',
      author: '',
      publisher: '',
      year: null,
      isbn: ISBN_YENI,
      note: 'not',
    });
  });

  it('okutulan ISBN listedeyse kesin', () => {
    expect(wishHits(ISBN_YENI, [], widx)).toEqual([{ id: 'w1', sure: true }]);
  });

  it('ISBN yoksa ad ve yazarla bulunur', () => {
    const hits = wishHits(ISBN_BASKA, [info({ title: 'İstanbul Kitabı', authors: ['Ziya Osman Saba'] })], widx);
    expect(hits[0]).toEqual({ id: 'w2', sure: true });
  });

  it('ilgisiz kitap listeye takılmaz', () => {
    expect(wishHits(ISBN_BASKA, [info({ title: 'Galata', authors: ['Robert Mantran'] })], widx)).toEqual([]);
  });

  it('aranan kitap zaten kitaplıkta görünüyorsa bulunur (ISBN ya da kesin ad); benzerlik yetmez', () => {
    expect(wishOwned(toWish('x1', { title: 'Galata', author: 'Robert Mantran', isbn: ISBN_GALATA }), idx)).toEqual(['d']);
    expect(wishOwned(toWish('x2', { title: 'Yarımburgaz Mağarası', author: 'Mehmet Özdoğan' }), idx)).toEqual(['e']);
    expect(wishOwned(toWish('x3', { title: 'İstanbul Semtleri Sözlüğü', author: 'Pakalın' }), idx)).toEqual([]);
    expect(wishOwned(toWish('x4', { title: 'Aziz İstanbul', author: 'Yahya Kemal' }), idx)).toEqual([]);
  });

  it('Bul penceresinde sözcük başlarıyla ve ISBN ile bulunur', () => {
    expect(searchWishes(wishes, 'aziz ist').map((w) => w.id)).toEqual(['w1']);
    expect(searchWishes(wishes, 'saba').map((w) => w.id)).toEqual(['w2']);
    expect(searchWishes(wishes, '0-306-40615-2').map((w) => w.id)).toEqual(['w1']);
    expect(searchWishes(wishes, 'galata')).toEqual([]);
    expect(searchWishes(wishes, 'a')).toEqual([]);
  });
});
