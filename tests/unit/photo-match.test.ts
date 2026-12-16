import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { buildMatchIndex, isbnFor, matchRead, matchSession, volumeOf } from '@/lib/sayim/photo-match';

const mk = (id: string, title: string, author: string, publisher: string, extra: Record<string, unknown> = {}) =>
  toBook(id, { title, author, publisher, year: 2000, ...extra }).book;
const read = (r: Partial<KunyeRead>): KunyeRead => ({ ...EMPTY_READ, isKunye: true, confidence: 'yuksek', ...r });

// Gerçek koleksiyona benzer: "İstanbul" neredeyse her adda geçer, ayırt eden nadir sözcüklerdir
const BOOKS = [
  mk('a', 'BİZANS İSTANBULU', 'DOĞAN KUBAN', 'TARİH VAKFI YURT YAYINLARI', { year: 2004 }),
  mk('b', 'OSMANLI İSTANBULU', 'DOĞAN KUBAN', 'TARİH VAKFI YURT YAYINLARI', { year: 2004 }),
  mk('c', 'İSTANBUL VE İSTANBULLULAR', 'ROBERT MANTRAN', 'İLETİŞİM YAYINLARI', { year: 1990 }),
  mk('d', 'GALATA', 'ROBERT MANTRAN', 'KÜLTÜR YAYINLARI', { year: 1998, isbn: '9789750800122' }),
  mk('e', 'YARIMBURGAZ MAĞARASI', 'MEHMET ÖZDOĞAN', 'EGE YAYINLARI', { year: 2011 }),
  mk('f', 'İSTANBUL ANSİKLOPEDİSİ 2. CİLT', 'REŞAT EKREM KOÇU', 'KOÇU YAYINLARI', { year: 1959 }),
  mk('g', 'İSTANBUL ANSİKLOPEDİSİ 3. CİLT', 'REŞAT EKREM KOÇU', 'KOÇU YAYINLARI', { year: 1960 }),
  // Aynı eserin iki nüshası
  mk('h1', 'BOĞAZİÇİ YALILARI', 'SEDAT HAKKI ELDEM', 'VEHBİ KOÇ VAKFI', { year: 1993 }),
  mk('h2', 'BOĞAZİÇİ YALILARI', 'SEDAT HAKKI ELDEM', 'VEHBİ KOÇ VAKFI', { year: 1993, location: 'B2-1' }),
  mk('k', 'İSTANBUL HATIRASI', 'ANONİM', 'YAPI KREDİ YAYINLARI', { year: 2005 }),
];
const idx = buildMatchIndex(BOOKS);

describe('fotoğrafla sayım: eşleştirme', () => {
  it('cilt numarası adından okunur', () => {
    expect(volumeOf('İSTANBUL ANSİKLOPEDİSİ 2. CİLT')).toBe(2);
    expect(volumeOf('Osmanlı Tarihi Cilt IV')).toBe(4);
    expect(volumeOf('Tarih Cilt I')).toBe(1);
    expect(volumeOf('İSTANBUL KİTABI')).toBeNull();
  });

  it('ISBN katalogda varsa kesin', () => {
    const m = matchRead(read({ title: 'Galata', isbns: ['9789750800122'] }), idx);
    expect(m.kind).toBe('kesin');
    expect(m.candidates[0].id).toBe('d');
    expect(m.candidates[0].reasons).toEqual(['isbn']);
  });

  it('ISBN tutuyor ama ad bambaşka: elle bakılsın', () => {
    const m = matchRead(read({ title: 'Kayıp Şehir Konstantinopolis', isbns: ['9789750800122'] }), idx);
    expect(m.kind).toBe('aday');
    expect(m.notes).toContain('adFarkli');
  });

  it('ISBN yok: nadir sözcük ve yazar ile kesin; kitaba yazılacak ISBN önerilir', () => {
    const m = matchRead(read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'], publisher: 'Tarih Vakfı Yurt Yayınları', year: 2004, isbns: ['9789750719387'] }), idx);
    expect(m.kind).toBe('kesin');
    expect(m.candidates[0].id).toBe('a');
    expect(m.isbn).toBe('9789750719387');
    // "Osmanlı İstanbulu" aynı yazar ve yayınevi olsa da açık arayla geride
    expect(m.candidates[1]?.id).toBe('b');
    expect(m.candidates[0].score - m.candidates[1].score).toBeGreaterThan(0.1);
  });

  it('Türkçe ek farkı: "Yarımburgaz Mağarası" ↔ "Yarımburgaz Mağarasında Kazılar"', () => {
    const m = matchRead(read({ title: 'Yarımburgaz Mağarası', authors: ['Mehmet Özdoğan'] }), idx);
    expect(m.kind).toBe('kesin');
    expect(m.candidates[0].id).toBe('e');
  });

  it('cilt farkı: 3. cilt fotoğrafı 2. cilde verilmez', () => {
    const m = matchRead(read({ title: 'İstanbul Ansiklopedisi', volume: 3, authors: ['Reşat Ekrem Koçu'] }), idx);
    expect(m.candidates[0].id).toBe('g');
    const two = m.candidates.find((c) => c.id === 'f');
    expect(two === undefined || two.score <= 0.3).toBe(true);
  });

  it('katalogda olmayan kitap "yok"', () => {
    const m = matchRead(read({ title: 'Kuantum Fiziğine Giriş', authors: ['Ali Veli'], publisher: 'Bilim Yayınları' }), idx);
    expect(m.kind).toBe('yok');
  });

  it('sadece "İstanbul" ortak: yeterli değil', () => {
    const m = matchRead(read({ title: 'İstanbul', authors: ['Orhan Pamuk'], publisher: 'YKY' }), idx);
    expect(m.kind).not.toBe('kesin');
  });

  it('okunamayan fotoğraf', () => {
    expect(matchRead(read({ isKunye: false }), idx).kind).toBe('okunamadi');
    expect(matchRead(null, idx).kind).toBe('okunamadi');
    expect(matchRead(read({ badIsbns: ['9789750800123'] }), idx).notes).toContain('isbnTutmadi');
  });

  it('kayıttaki ISBN farklıysa ISBN önerilmez, not düşülür', () => {
    const m = matchRead(read({ title: 'Galata', authors: ['Robert Mantran'], publisher: 'Kültür Yayınları', year: 1998, isbns: ['9789750719387'] }), idx);
    expect(m.kind).toBe('kesin');
    expect(m.candidates[0].id).toBe('d');
    expect(m.isbn).toBeNull();
    expect(m.notes).toContain('isbnFarkli');
  });

  it('iki nüsha: iki fotoğraf iki ayrı kayda gider; önce bu raftaki ya da rafsız nüsha', () => {
    const r = read({ title: 'Boğaziçi Yalıları', authors: ['Sedat Hakkı Eldem'] });
    const [m1, m2] = matchSession([r, r], idx, 'A1-1');
    expect(m1.kind).toBe('kesin');
    expect(m1.candidates[0].id).toBe('h1');
    expect(m2.kind).toBe('kesin');
    expect(m2.candidates[0].id).toBe('h2');
    expect(m2.notes).toContain('nusha');
  });

  it('aynı kitap iki kez çekilmiş (tek nüsha): ikincisi tekrar uyarısıyla aday', () => {
    const r = read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'] });
    const [m1, m2] = matchSession([r, r], idx, 'A1-1');
    expect(m1.kind).toBe('kesin');
    expect(m2.kind).toBe('aday');
    expect(m2.notes).toContain('tekrar');
  });

  it('elle seçilenler sabit kalır ve alınmış sayılır', () => {
    const r = read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'] });
    const res = matchSession([r, r], idx, 'A1-1', new Map([[0, 'a']]));
    expect(res[0].candidates[0].id).toBe('a');
    expect(res[1].notes).toContain('tekrar');
  });

  it('"Anonim" yazarlı kayıt yazar farkından ceza almaz', () => {
    const m = matchRead(read({ title: 'İstanbul Hatırası', authors: ['Ahmet Yılmaz'], publisher: 'Yapı Kredi Yayınları' }), idx);
    expect(m.candidates[0].id).toBe('k');
  });

  it('isbnFor: yalnız kitapta ISBN yoksa ve künyede tek ISBN varsa', () => {
    expect(isbnFor(read({ isbns: ['9789750719387'] }), { isbn: '' })).toBe('9789750719387');
    expect(isbnFor(read({ isbns: ['9789750719387'] }), { isbn: '9789750800122' })).toBeNull();
    expect(isbnFor(read({ isbns: ['9789750719387', '9789750800122'] }), { isbn: '' })).toBeNull();
  });
});
