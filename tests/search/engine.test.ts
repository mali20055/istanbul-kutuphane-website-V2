import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { toBook, type Book } from '@/lib/books/schema';
import { SearchEngine } from '@/lib/search/engine';
import { fold } from '@/lib/search/fold';
import { tokenize } from '@/lib/search/tokenize';
import { parseQuery } from '@/lib/search/queryParser';
import { highlight } from '@/lib/search/highlight';
import { sortBooks } from '@/lib/search/sort';
import { applyFilters, computeFacets, EMPTY_FILTERS } from '@/lib/search/facets';
import golden from '@/docs/reference/search-golden-queries.json';

const mk = (id: string, title: string, author = 'X', publisher = 'Y', extra: Record<string, unknown> = {}) =>
  toBook(id, { title, author, publisher, year: 2000, ...extra }).book;

// SEARCH.md §1'deki eski hataları yeniden üreten küçük küme
const BOOKS: Book[] = [
  mk('1', 'BİZANS'),
  mk('2', 'BİZANS İMPARATORLUĞU TARİHİ'),
  mk('3', "BİZANS'IN SURLARI"),
  mk('4', 'SEYAHATNÂMESİ', 'EVLİYA ÇELEBİ'),
  mk('5', 'EVLİYA ÇELEBİ SEYAHATNAMESİ', 'EVLİYA ÇELEBİ'),
  mk('6', 'TEŞRİFAT-I HÜMÂYUNU'),
  mk('7', 'HATIRALAR', 'M.ORHAN BAYRAK', 'KÜLTÜR,SANAT'),
  mk('8', 'CİLT I'),
  mk('9', 'XIX. YÜZYILDA İSTANBUL'),
  mk('10', 'BEYOĞLU', 'İLBER ORTAYLI', 'TİMAŞ', { year: 1990 }),
  mk('11', 'ESKİ İSTANBUL', 'KOLLEKTİF', 'YAPI KREDİ YAYINLARI', { year: 1985 }),
  mk('12', 'KENT DERGİSİ', 'KOLEKTİF', 'İSTANBUL BÜYÜKŞEHİR BELEDİYESİ', { year: null }),
  mk('13', "İSTANBUL'UN SEMTLERİ", 'M. ÂKİF AYDIN', 'TARİH VAKFI', { year: 2010, description: 'Bu kitap *yalıları* anlatır.' }),
  ...Array.from({ length: 60 }, (_, i) => mk(`b${i}`, `BOĞAZİÇİ ${i}`)),
];

const engine = new SearchEngine();
engine.addAll(BOOKS);
const ids = (q: string) => engine.search(q).ids;

describe('fold / tokenize', () => {
  it('Türkçe ve şapkalı harfler, İ tuzağı', () => {
    expect(fold('İĞŞÇÖÜÂÎÛ ığşçöüâîû I')).toBe('igscouaiu igscouaiu i');
    expect(fold('Café')).toBe('cafe');
  });
  it('yapışık noktalama, kesme, tire, Roma rakamı', () => {
    expect(tokenize('M.ORHAN')).toEqual(['m', 'orhan']);
    expect(tokenize('KÜLTÜR,SANAT')).toEqual(['kultur', 'sanat']);
    expect(tokenize("İSTANBUL'UN")).toEqual(['istanbul', 'un', 'istanbulun']);
    expect(tokenize('KASR-I')).toEqual(['kasr', 'i', 'kasri']);
    expect(tokenize('XIX.')).toEqual(['xix', '19']);
    expect(tokenize('1.KİTAP')).toEqual(['1', 'kitap']);
  });
});

describe('SearchEngine', () => {
  it('Hata 1: tam eşleşme diğerlerini gizlemez', () => {
    expect(ids('bizans').sort()).toEqual(['1', '2', '3']);
    expect(ids('bizans')[0]).toBe('1'); // birebir ad en üstte
  });
  it('Hata 2: sınır yok', () => {
    expect(ids('bogazici').length).toBe(60);
  });
  it('Hata 3: şapkalı harfler', () => {
    expect(ids('humayunu')).toContain('6');
    expect(ids('seyahatname').sort()).toEqual(['4', '5']);
    expect(ids('akif aydin')).toContain('13');
  });
  it('Hata 4: yapışık noktalama', () => {
    expect(ids('orhan')).toContain('7');
    expect(ids('sanat')).toContain('7');
  });
  it('Hata 5: tek harf ve Roma rakamı', () => {
    expect(ids('cilt i')).toContain('8');
    expect(ids('xix yuzyil')).toContain('9');
  });
  it('yazım hatası affedilir', () => {
    expect(ids('ilber ortyli')).toContain('10');
  });
  it('kısaltmalar ve kollektif/kolektif', () => {
    expect(ids('yky')).toContain('11');
    expect(ids('ibb')).toContain('12');
    expect(ids('kolektif').sort()).toEqual(['11', '12']);
  });
  it('sorgu dili: alan, ifade, hariç, yıl', () => {
    expect(ids('yazar:ortaylı')).toEqual(['10']);
    expect(ids('ad:beyoglu')).toEqual(['10']);
    expect(ids('"evliya celebi seyahatnamesi"')).toEqual(['5']);
    expect(ids('bizans -surlari').sort()).toEqual(['1', '2']);
    expect(engine.search('yıl:1980-1995').parsed.year).toEqual({ min: 1980, max: 1995 });
  });
  it('VE boşsa VEYA ile gevşer ve söyler', () => {
    const r = engine.search('bizans beyoglu');
    expect(r.relaxed).toBe(true);
    expect(r.ids.length).toBeGreaterThan(0);
  });
  it('açıklama eşleşmeleri ayrı bölümde', () => {
    const r = engine.search('yalilari');
    expect(r.ids).not.toContain('13');
    expect(r.descriptionOnly).toContain('13');
  });
  it('açıklama dizini arka planda kurulur, kurulmadan aranırsa eksiksiz tamamlanır', () => {
    const e = new SearchEngine();
    e.addAll(BOOKS);
    expect(e.pendingDescriptions).toBeGreaterThan(0);
    // Kuyruk bitmeden arama: sonuç yine tam olmalı
    expect(e.search('yalilari').descriptionOnly).toContain('13');
    expect(e.pendingDescriptions).toBe(0);
    // Parça parça kurulum: 0 ms bütçe bile en az bir kayıt ilerletir
    const f = new SearchEngine();
    f.addAll(BOOKS);
    const before = f.pendingDescriptions;
    expect(f.buildDescriptions(0)).toBe(before - 1);
    while (f.buildDescriptions(0) > 0);
    expect(f.search('yalilari').descriptionOnly).toContain('13');
    // Kuyruktayken silinen kitap açıklama sonucunda çıkmaz
    const g = new SearchEngine();
    g.addAll(BOOKS);
    g.remove('13');
    expect(g.search('yalilari').descriptionOnly).not.toContain('13');
  });
  it('artımlı güncelleme', () => {
    const e = new SearchEngine();
    e.addAll(BOOKS.slice(0, 3));
    e.upsert(mk('2', 'GALATA'));
    expect(e.search('galata').ids).toEqual(['2']);
    e.remove('2');
    expect(e.search('galata').ids).toEqual([]);
  });
  it('temel doğruluk: motor truth kümesini %100 kapsar', () => {
    for (const q of ['bizans', 'istanbul', 'evliya celebi', 'orhan', 'akif aydin', 'yky']) {
      const got = new Set(ids(q));
      for (const id of engine.truth(q)) expect(got.has(id), `${q} → ${id}`).toBe(true);
    }
  });
});

describe('parseQuery', () => {
  it('bozuk girdiye dayanıklı', () => {
    expect(parseQuery('xyz:abc').terms).toEqual(['xyz abc']);
    expect(parseQuery('"kapanmamış ifade').phrases).toEqual(['kapanmamış ifade']);
    expect(parseQuery('raf:A-03 etiket:mimari').shelf).toBe('A-03');
    expect(parseQuery('yıl:<1950').year).toEqual({ min: null, max: 1949 });
  });
});

describe('highlight', () => {
  it('katlanmış eşleşmeyi orijinal konuma eşler', () => {
    const seg = highlight("İSTANBUL'UN SEMTLERİ", ['istanbul']);
    expect(seg[0]).toEqual({ text: 'İSTANBUL', match: true });
    const s2 = highlight('Hümâyunu ve Hümayun', ['humayun']);
    expect(s2.filter((s) => s.match).map((s) => s.text)).toEqual(['Hümâyun', 'Hümayun']);
  });
});

describe('sort ve fasetler', () => {
  it('Türkçe sıralama, sayısal, yılsızlar sonda', () => {
    const list = [mk('a', 'ÖLÜM'), mk('b', 'ÇARŞI'), mk('c', 'İSTANBULUM 38'), mk('d', 'İSTANBULUM 9'), mk('e', 'CAMİ')];
    expect(sortBooks(list, 'ad-artan').map((b) => b.id)).toEqual(['e', 'b', 'd', 'c', 'a']);
    const years = sortBooks(BOOKS.slice(9, 13), 'yil-azalan').map((b) => b.id);
    expect(years.at(-1)).toBe('12');
  });
  it('faset sayıları kendi faseti hariç uygulanır', () => {
    const ctx = { shelfIds: new Set<string>(), now: Date.now() };
    const f = { ...EMPTY_FILTERS, authors: ['kollektif'] };
    expect(applyFilters(BOOKS, f, ctx).map((b) => b.id)).toEqual(['11']);
    const facets = computeFacets(BOOKS, f, ctx, () => '');
    expect(facets.authors.find((a) => a.key === 'ilber ortayli')?.count).toBe(1);
  });
});

// Altın testler (SEARCH.md §9): sadece gerçek fixture varsa.
const FIXTURE = path.resolve(__dirname, '../../.data/fixtures/books.json');
// Gerçek fixture düz bir dizidir; scripts/dev/demo-library.mjs'in sentetik kitaplığı ({ _aciklama, books })
// altın testlere uymaz (beklenen kayıtlar orada yok), o durumda bu blok atlanır.
const fixtureRaw: unknown = fs.existsSync(FIXTURE) ? JSON.parse(fs.readFileSync(FIXTURE, 'utf8')) : null;
const hasFixture = Array.isArray(fixtureRaw);
describe.skipIf(!hasFixture)('altın arama testleri (.data/fixtures/books.json)', () => {
  const raw = hasFixture ? (fixtureRaw as Record<string, unknown>[]) : [];
  const books = raw.map((r) => toBook(String(r.id), r).book);
  const e = new SearchEngine();
  const t0 = performance.now();
  e.addAll(books);
  const build = performance.now() - t0;
  const t1 = performance.now();
  e.buildDescriptions();
  const descBuild = performance.now() - t1;
  // Açılışı kilitleyen kısım ana dizin; açıklama dizini arka planda parça parça kurulur.
  it('indeks kurulumu < 300 ms', () => expect(build).toBeLessThan(300));
  it('açıklama dizini (arka plan) toplamı makul: < 1500 ms', () => expect(descBuild).toBeLessThan(1500));
  for (const g of golden.sorgular) {
    it(`${g.query} ≥ ${g.beklenenEnAz}`, () => {
      const r = new Set(e.search(g.query).ids);
      expect(r.size).toBeGreaterThanOrEqual(g.beklenenEnAz);
      for (const m of g.mutlakaIcermeli as (string | { id: string })[]) {
        const id = typeof m === 'string' ? m : m.id;
        expect(r.has(id), id).toBe(true);
      }
      for (const id of e.truth(g.query)) expect(r.has(id), `truth ${id}`).toBe(true);
    });
  }
  it('sorgu p95 < 10 ms', () => {
    const times: number[] = [];
    for (let i = 0; i < 5; i++) for (const g of golden.sorgular) {
      const t = performance.now();
      e.search(g.query);
      times.push(performance.now() - t);
    }
    times.sort((a, b) => a - b);
    expect(times[Math.floor(times.length * 0.95)]).toBeLessThan(10);
  });
});
if (!hasFixture) console.warn('⚠ Altın arama testleri atlandı: .data/fixtures/books.json yok (npm run scripts:fixture).');

describe('arama düzeltmeleri (site analizi H9, H11 ve sınama testleri)', () => {
  const shelves: Record<string, string> = { s1: 'A-03', s2: 'A-30', s3: 'A1-1', s4: 'A10-1' };
  const e = new SearchEngine((b) => shelves[b.location] ?? '');
  e.addAll([
    mk('h1', 'II. ABDÜLHAMİD', 'İLBER ORTAYLI', 'TİMAŞ', { isbn: '978-975-08-0001-6', year: 1985, location: 's1' }),
    mk('h2', 'XIX. YÜZYILDA İSTANBUL', 'ZEYNEP ÇELİK', 'TARİH VAKFI', { isbn: '9750800012', year: 1975, location: 's2' }),
    mk('h3', 'ESKİ İSTANBUL', 'KOLLEKTİF', 'YKY', { year: 1984, location: 's3', tags: ['imzalı'] }),
    mk('h4', 'İSTANBUL 1986', 'X', 'Y', { year: 1960, location: 's4' }),
    mk('h5', 'İSTANBUL HATIRALARI', 'İLBER ORTAYLI', 'KRONİK', { year: 1995, location: 's3' }),
  ]);
  const find = (q: string) => e.search(q).ids.sort();

  it('H9: tırnak içinde Roma rakamı', () => {
    expect(find('"II. Abdülhamid"')).toEqual(['h1']);
    expect(find('"2. Abdülhamid"')).toEqual(['h1']);
    expect(find('"XIX. yüzyıl"')).toEqual(['h2']);
  });
  it('H11: ISBN birebir, 10↔13 çevrilir, bulanık değil', () => {
    expect(find('9789750800016')).toEqual(['h1']);
    expect(find('978-975-08-0001-6')).toEqual(['h1']);
    // kayıtta ISBN-10, aranan ISBN-13
    expect(find('9789750800012'.slice(0, 12) + '0')).toEqual([]); // kontrol hanesi yanlış, başka kitap çıkmaz
    expect(find('975-08-0001-2')).toEqual(['h2']);
    // kitaplıkta olmayan ISBN: hiçbir şey (eskiden 3 kitap geliyordu)
    expect(find('9789750800036')).toEqual([]);
  });
  it('yıl bulanık değil', () => {
    expect(find('1985')).toEqual(['h1']);
    expect(find('istanbul 1986')).toEqual(['h4']);
  });
  it('çıplak yıl aralığı yayın yılı süzgecidir', () => {
    expect(e.search('1950-1970').parsed.year).toEqual({ min: 1950, max: 1970 });
    expect(e.search('1950–1970').parsed.year).toEqual({ min: 1950, max: 1970 });
    expect(parseQuery('1950-1970').terms).toEqual([]);
  });
  it('alanlı dışlama: -yazar:, -raf:, -etiket:', () => {
    expect(find('istanbul -yazar:ortaylı')).toEqual(['h2', 'h3', 'h4']);
    expect(find('-yazar:ortaylı')).toEqual(['h2', 'h3', 'h4']);
    expect(find('istanbul -etiket:imzalı')).toEqual(['h2', 'h4', 'h5']);
    expect(find('istanbul -raf:A1-1')).toEqual(['h2', 'h4']);
  });
  it('raf kodu: A-3 = A-03, A-30 değil; A1 A10 değil', () => {
    expect(find('raf:A-3')).toEqual(['h1']);
    expect(find('raf:a3')).toEqual(['h1']);
    expect(find('raf:A1')).toEqual(['h3', 'h5']);
    expect(find('raf:A10')).toEqual(['h4']);
    expect(find('raf:a')).toEqual(['h1', 'h2', 'h3', 'h4', 'h5']);
  });
  it('rakam dışlaması birebir', () => {
    expect(find('istanbul -19')).toEqual(['h3', 'h4', 'h5']);
  });
});

describe('raf değişiminde kısmi yeniden dizinleme', () => {
  it('yalnız raf kodu değişen kitap yeniden dizinlenir; raf araması yeni kodu bulur', () => {
    const codes = new Map([['r1', 'A-1'], ['r2', 'B-2']]);
    const e = new SearchEngine((b) => codes.get(b.location) ?? '');
    e.addAll([
      mk('a', 'GALATA KULESİ', 'X', 'Y', { location: 'r1' }),
      mk('b', 'PERA PALAS', 'X', 'Y', { location: 'r2' }),
    ]);
    expect(e.reindexShelves()).toBe(0);
    codes.set('r1', 'C-9');
    expect(e.reindexShelves()).toBe(1);
    expect(e.search('raf:C-9').ids).toEqual(['a']);
    expect(e.search('C-9').ids).toEqual(['a']);
    expect(e.search('raf:A-1').ids).toHaveLength(0);
  });
});
