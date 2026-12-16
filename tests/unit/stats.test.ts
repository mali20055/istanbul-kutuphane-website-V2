import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { toHall, toShelf } from '@/lib/shelves/schema';
import { draftPlan, planCells } from '@/lib/plan/model';
import { additions, coverage, nameStats, normalizeSize, overview, pageStats, semtStats, shelfStats, sizeStats, topicStats, valueStats, yearStats } from '@/lib/stats/compute';
import { semtsInTitle } from '@/lib/stats/semtler';

const now = Date.UTC(2026, 11, 16, 12);
const book = (id: string, extra: Record<string, unknown> = {}) =>
  toBook(id, {
    title: `KİTAP ${id}`,
    author: 'ALİ VELİ',
    publisher: 'ÖRNEK YAYINLARI',
    year: 2000,
    pages: 200,
    size: '13,5x21 cm',
    price: 100,
    current_value: 150,
    description: 'Açıklama',
    categories: ['Mimari'],
    imageUrl: 'https://x/y.jpg',
    ...extra,
  }).book;

describe('Ö3: genel bakış', () => {
  it('sayfaları toplar, raf uzunluğunu sayfadan, bilinmeyeni ortancadan tahmin eder', () => {
    const o = overview([book('a', { pages: 100 }), book('b', { pages: 300 }), book('c', { pages: 0 })], now);
    expect(o.total).toBe(3);
    expect(o.pagesTotal).toBe(400);
    expect(o.pagesKnown).toBe(2);
    expect(o.pagesMedian).toBe(200);
    expect(o.shelfGuessed).toBe(1);
    // 0,5 + 100·0,0062 = 1,12 · 0,5 + 300·0,0062 = 2,36 · ortanca 200 → 1,74
    expect(o.shelfCm).toBeCloseTo(1.12 + 2.36 + 1.74, 5);
  });

  it('kollektifi yazar saymaz, geçersiz yılı en eski saymaz', () => {
    const o = overview([book('a', { author: 'KOLLEKTİF' }), book('b', { author: 'Kolektif' }), book('c', { year: 1200 }), book('d', { year: 1890 })], now);
    expect(o.authors).toBe(1);
    expect(o.oldest?.id).toBe('d');
    expect(o.yearsKnown).toBe(3);
  });
});

describe('Ö3: konular', () => {
  it('payı kitap sayısına göre, birlikte görülenleri konunun kitaplarına göre verir', () => {
    const t = topicStats(
      [book('a', { categories: ['Mimari', 'Bizans Dönemi'] }), book('b', { categories: ['Mimari'] }), book('c', { categories: [] }), book('d', { categories: ['Bizans Dönemi', 'Mimari', 'Mimari'], year: 1975 })],
      now,
    );
    expect(t.rows.map((r) => [r.label, r.count])).toEqual([
      ['Mimari', 3],
      ['Bizans Dönemi', 2],
    ]);
    expect(t.rows[0].share).toBeCloseTo(0.75);
    expect(t.none).toBe(1);
    expect(t.avgPerBook).toBeCloseTo(5 / 3);
    expect(t.co.get('Bizans Dönemi')?.[0]).toMatchObject({ label: 'Mimari', count: 2, share: 1 });
    expect(t.co.get('Mimari')?.[0].share).toBeCloseTo(2 / 3);
    expect(t.decades.get('Bizans Dönemi')).toEqual(new Map([[2000, 1], [1970, 1]]));
  });
});

describe('Ö3: basım yılları', () => {
  it('on yılları boşluksuz doldurur, geçersizleri ayrı sayar', () => {
    const y = yearStats([book('a', { year: 1925 }), book('b', { year: 1955 }), book('c', { year: 2055 }), book('d', { year: 0 }), book('e', { year: 2026 })], now);
    expect(y.decades[0]).toEqual({ dec: 1920, n: 1 });
    expect(y.decades.at(-1)).toEqual({ dec: 2020, n: 1 });
    expect(y.decades).toHaveLength(11);
    expect(y.unknown).toBe(2);
    expect(y.preReform).toBe(1);
    expect(y.yearsFrom).toBe(1950);
    expect(y.beforeYears).toBe(1);
    expect(y.years[0]).toEqual({ year: 1950, n: 0 });
    expect(y.years.at(-1)).toEqual({ year: 2026, n: 1 });
  });
});

describe('Ö3: yazar ve yayınevi', () => {
  it('çok yazarlıları ayırır, en sık yazılışı ad yapar, kollektifi ayrı tutar', () => {
    const s = nameStats(
      [book('a', { author: 'ÇELİK GÜLERSOY' }), book('b', { author: 'Çelik Gülersoy' }), book('c', { author: 'ÇELİK GÜLERSOY - HALDUN HÜREL' }), book('d', { author: 'KOLLEKTİF' }), book('e', { author: '' })],
      'author',
    );
    expect(s.rows[0]).toMatchObject({ key: 'celik gulersoy', name: 'ÇELİK GÜLERSOY', count: 3 });
    expect(s.rows[1]).toMatchObject({ name: 'HALDUN HÜREL', count: 1 });
    expect(s.collective).toBe(1);
    expect(s.missing).toBe(1);
    expect(s.singles).toBe(1);
  });

  it('yayınevinde boş olanı eksik sayar', () => {
    const s = nameStats([book('a'), book('b', { publisher: 'YAYINEVİ BİLGİSİ YOK' }), book('c', { publisher: 'örnek yayınları' })], 'publisher');
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0].count).toBe(2);
    expect(s.missing).toBe(1);
  });
});

describe('Ö3: sayfa ve ebat', () => {
  it('sayfa sınıfları ve uçlar', () => {
    const p = pageStats([book('a', { pages: 50 }), book('b', { pages: 100 }), book('c', { pages: 1200 }), book('d', { pages: 0 })]);
    expect(p.bins[0].n).toBe(1);
    expect(p.bins[1].n).toBe(1);
    expect(p.bins.at(-1)).toEqual({ from: 1000, to: null, n: 1 });
    expect(p.thickest?.id).toBe('c');
    expect(p.thinnest?.id).toBe('a');
    expect(p.unknown).toBe(1);
  });

  it('ebat yazımlarını birleştirir', () => {
    expect(normalizeSize('13.5x21 cm')).toBe('13,5 × 21 cm');
    expect(normalizeSize('13,5 X 21')).toBe('13,5 × 21 cm');
    expect(normalizeSize('16,0x24cm')).toBe('16 × 24 cm');
    expect(normalizeSize('Büyük')).toBeNull();
    const s = sizeStats([book('a', { size: '13.5x21 cm' }), book('b', { size: '13,5x21' }), book('c', { size: '' })]);
    expect(s.exact[0]).toEqual({ label: '13,5 × 21 cm', n: 2 });
    expect(s.classes.find((c) => c.key === 'orta')?.n).toBe(2);
    expect(s.unknown).toBe(1);
  });
});

describe('Ö3: semtler', () => {
  it('tam kelimeyi ve kesme işaretli eki tanır, ön ek eşleştirmez', () => {
    expect(semtsInTitle("BEYOĞLU'NDA BÜYÜLÜ GECELER").map((s) => s.name)).toEqual(['Beyoğlu']);
    expect(semtsInTitle('GALATA-PERA ARASI').map((s) => s.name)).toEqual(['Galata', 'Pera']);
    expect(semtsInTitle('GALATASARAY LİSESİ')).toEqual([]);
    expect(semtsInTitle('İSTANBUL MODASI')).toEqual([]);
    expect(semtsInTitle("BÜYÜKADA'DA BİR YAZ").map((s) => s.name)).toEqual(['Adalar']);
    expect(semtsInTitle('Üsküdar’a Giderken').map((s) => s.name)).toEqual(['Üsküdar']);
  });

  it('bir kitabı aynı semt için bir kez sayar', () => {
    const s = semtStats([book('a', { title: 'GALATA VE GALATA KULESİ' }), book('b', { title: 'BALAT' }), book('c', { title: 'İSTANBUL' })]);
    expect(s.rows.map((r) => [r.semt.name, r.count])).toEqual([
      ['Balat', 1],
      ['Galata', 1],
    ]);
    expect(s.books).toBe(2);
  });
});

describe('Ö3: raflar', () => {
  it('kitapları rafa, raf kodunu plandaki göze bağlar ve doluluğu hesaplar', () => {
    const plan = draftPlan();
    const box = [...planCells(plan).values()].flat().find((b) => b.code && !b.void)!;
    const hall = toHall('h1', { name: 'Salon', plan: JSON.stringify(plan) });
    const shelves = [toShelf('s1', { code: box.code.toLowerCase(), hallId: 'h1' }), toShelf('s2', { code: 'YOK-1', hallId: 'h1' })];
    const books = [book('a', { location: 's1', pages: 300 }), book('b', { location: 's1', pages: 300 }), book('c', { location: 's2' }), book('d')];
    const s = shelfStats(books, shelves, [hall]);
    expect(s.placed).toBe(3);
    expect(s.total).toBe(4);
    expect(s.measured).toBe(1);
    const r1 = s.rows.find((r) => r.shelf.id === 's1')!;
    expect(r1.n).toBe(2);
    expect(r1.usedCm).toBeCloseTo(2 * 2.36);
    expect(r1.widthCm).toBeCloseTo(box.x1 - box.x0);
    expect(r1.fill).toBeCloseTo((2 * 2.36) / (box.x1 - box.x0));
    expect(s.rows.find((r) => r.shelf.id === 's2')?.fill).toBeNull();
    expect(s.halls[0]).toMatchObject({ shelves: 2, n: 3 });
  });
});

describe('Ö3: kayıtların durumu ve ekleniş', () => {
  it('kapsamı sayar; fiyat yalnız istenince', () => {
    const rows = coverage([book('a', { isbn: '9780306406157', location: 'r' }), book('b', { description: '', isbn: '123', categories: [] })], new Set(['r']), now, false);
    const get = (k: string) => rows.find((r) => r.key === k)!;
    expect(get('isbn').have).toBe(1);
    expect(get('aciklama').have).toBe(1);
    expect(get('konu').have).toBe(1);
    expect(get('raf').have).toBe(1);
    expect(rows.some((r) => r.key === 'fiyat')).toBe(false);
    expect(coverage([book('a')], new Set(), now, true).find((r) => r.key === 'fiyat')?.have).toBe(1);
  });

  it('ayları boşluksuz sıralar, tarihsizleri ayrı sayar', () => {
    const a = additions([book('a', { createdAt: Date.UTC(2026, 9, 3) }), book('b', { createdAt: Date.UTC(2026, 11, 10) }), book('c', { createdAt: Date.UTC(2026, 11, 1) }), book('d')], now);
    expect(a.months.map((m) => [m.key, m.n])).toEqual([
      ['2026-9', 1],
      ['2026-10', 0],
      ['2026-11', 2],
    ]);
    expect(a.dated).toBe(3);
    expect(a.undated).toBe(1);
    expect(a.last30).toBe(2);
  });
});

describe('Ö3: değer (yalnız sahip)', () => {
  it('farkı yalnız iki değeri de olanlarda hesaplar', () => {
    const v = valueStats(
      [book('a', { price: 100, current_value: 400, year: 1920 }), book('b', { price: 200, current_value: 150 }), book('c', { price: 0, current_value: 900 }), book('d', { price: 50, current_value: null })],
      now,
    );
    expect(v.priced).toBe(3);
    expect(v.valued).toBe(3);
    expect(v.both).toBe(2);
    expect(v.buyTotal).toBe(350);
    expect(v.valueTotal).toBe(1450);
    expect(v.gain).toBe(250);
    expect(v.gainBase).toBe(300);
    expect(v.top.map((b) => b.id)).toEqual(['c', 'a', 'b']);
    expect(v.gainers.map((g) => [g.book.id, g.gain])).toEqual([['a', 300]]);
    expect(v.eras.find((e) => e.key === 'eski')).toMatchObject({ n: 1, avgBuy: 100, avgValue: 400 });
    expect(v.bins.find((b) => b.from === 500)?.n).toBe(1);
  });
});

describe('Ö3: yüzde yazımı', () => {
  it('eksik varken %100, varken %0 yazmaz', async () => {
    const { pctText } = await import('@/lib/stats/options');
    expect(pctText(2408 / 2412)).toBe('%99,8');
    expect(pctText(0.9999)).toBe('%99,9');
    expect(pctText(1)).toBe('%100');
    expect(pctText(0.0004)).toBe('%0,1');
    expect(pctText(0)).toBe('%0');
    expect(pctText(0.734)).toBe('%73');
  });
});
