import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { barcodeIsbn, barcodeState, chosenIsbn, countRows, review, toPlace, type ReviewItem } from '@/lib/sayim/photo-review';

const mk = (id: string, title: string, author: string, extra: Record<string, unknown> = {}) => toBook(id, { title, author, publisher: 'P', year: 2000, ...extra }).book;
const read = (r: Partial<KunyeRead>): KunyeRead => ({ ...EMPTY_READ, isKunye: true, confidence: 'yuksek', ...r });
const idx = buildMatchIndex([
  mk('a', 'BİZANS İSTANBULU', 'DOĞAN KUBAN'),
  mk('b', 'YARIMBURGAZ MAĞARASI', 'MEHMET ÖZDOĞAN', { isbn: '9789750800122' }),
  mk('c', 'GALATA KULESİ', 'SEMAVİ EYİCE'),
]);
let n = 0;
const item = (p: Partial<ReviewItem>): ReviewItem => ({ id: `i${++n}`, pos: n, status: 'okundu', read: null, choice: null, isbnPick: null, savedBook: null, ...p });

describe('fotoğrafla sayım: kontrol listesi', () => {
  it('durumlar: okunuyor, kesin (hazır), katalogda yok, okunamadı, atlandı, kaydedildi', () => {
    const rows = review(
      [
        item({ status: 'okunuyor' }),
        item({ read: read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'], isbns: ['9789750719387'] }) }),
        item({ read: read({ title: 'Kuantum Fiziği', authors: ['Ali Veli'] }) }),
        item({ read: read({ isKunye: false }) }),
        item({ read: read({ title: 'Galata Kulesi' }), choice: { kind: 'atla' } }),
        item({ savedBook: 'b' }),
      ],
      idx,
      'R1',
    );
    expect(rows.map((r) => r.kind)).toEqual(['okunuyor', 'hazir', 'yok', 'okunamadi', 'atla', 'kayitli']);
    const plan = toPlace(rows);
    expect(plan).toEqual([{ bookId: 'a', pos: rows[1].item.pos, isbn: '9789750719387' }]);
    expect(countRows(rows).hazir).toBe(1);
  });

  it('elle seçim: ISBN yalnız kitapta yoksa ve künyede tekse yazılır', () => {
    const rows = review(
      [
        item({ read: read({ title: 'Bilinmez', isbns: ['9789750719387'] }), choice: { kind: 'kitap', id: 'c' } }),
        item({ read: read({ title: 'Bilinmez 2', isbns: ['9789750719387'] }), choice: { kind: 'kitap', id: 'b' } }),
      ],
      idx,
      'R1',
    );
    expect(toPlace(rows)).toEqual([
      { bookId: 'c', pos: rows[0].item.pos, isbn: '9789750719387' },
      { bookId: 'b', pos: rows[1].item.pos, isbn: null },
    ]);
  });

  it('künyede iki ISBN: kullanıcı seçene dek ISBN yazılmaz', () => {
    const r = read({ title: 'Galata Kulesi', authors: ['Semavi Eyice'], isbns: ['9789750719387', '9780306406157'] });
    const [row] = review([item({ read: r })], idx, 'R1');
    expect(row.kind).toBe('hazir');
    expect(row.kind === 'hazir' && row.isbn).toBeNull();
    const [row2] = review([item({ read: r, isbnPick: '9789750719387' })], idx, 'R1');
    expect(row2.kind === 'hazir' && row2.isbn).toBe('9789750719387');
  });

  it('aynı kitap iki fotoğrafa verilemez: ikincisi karar bekler', () => {
    const rows = review([item({ choice: { kind: 'kitap', id: 'a' } }), item({ choice: { kind: 'kitap', id: 'a' } })], idx, 'R1');
    expect(rows.map((r) => r.kind)).toEqual(['hazir', 'aday']);
    expect(rows[1].kind === 'aday' && rows[1].result.notes).toContain('tekrar');
    expect(toPlace(rows)).toHaveLength(1);
  });

  it('formdan eklenen kitap kayıtlı sayılır ve başka fotoğrafa verilmez', () => {
    const rows = review(
      [item({ choice: { kind: 'eklendi', id: 'c' } }), item({ read: read({ title: 'Galata Kulesi', authors: ['Semavi Eyice'] }) })],
      idx,
      'R1',
    );
    expect(rows[0]).toMatchObject({ kind: 'kayitli', added: true });
    expect(rows[1].kind).toBe('aday');
  });
});

describe('barkodla ISBN doğrulaması (K-55)', () => {
  // 9789750719387 ve 9780306406157 sağlaması tutan ISBN'ler; b kaydının ISBN'i 9789750800122
  it('barkod ISBN mi: yalnız 978/979, sağlaması tutan 13 hane', () => {
    expect(barcodeIsbn('9789750719387')).toBe('9789750719387');
    expect(barcodeIsbn('978-975-07-1938-7')).toBe('9789750719387');
    expect(barcodeIsbn('9789750719388')).toBeNull(); // sağlama
    expect(barcodeIsbn('9771234567003')).toBeNull(); // dergi (ISSN)
    expect(barcodeIsbn('8690000000000')).toBeNull(); // ürün barkodu
    expect(barcodeIsbn('0306406152')).toBeNull(); // ISBN-10 barkodda olmaz
  });

  it('durum: aynı, farklı (seçilene kadar karar yok), yalnız barkod, künye bekleniyor', () => {
    const r = read({ title: 'X', isbns: ['9789750719387'] });
    expect(barcodeState(item({ read: r, barcode: '9789750719387' }))).toEqual({ kind: 'ayni', barcode: '9789750719387' });
    expect(barcodeState(item({ read: r, barcode: '9780306406157' }))).toEqual({ kind: 'farkli', barcode: '9780306406157', kunye: ['9789750719387'], use: null });
    expect(barcodeState(item({ read: r, barcode: '9780306406157', isbnPick: '9789750719387' }))).toMatchObject({ kind: 'farkli', use: '9789750719387' });
    expect(barcodeState(item({ read: r, barcode: '9780306406157', isbnPick: '9780306406157' }))).toMatchObject({ kind: 'farkli', use: '9780306406157' });
    expect(barcodeState(item({ read: r, barcode: '9780306406157', isbnPick: '9789750800122' }))).toMatchObject({ kind: 'farkli', use: null }); // ikisinden biri değil
    expect(barcodeState(item({ read: read({ title: 'X', badIsbns: ['9789750719388'] }), barcode: '9780306406157' }))).toEqual({ kind: 'yalniz', barcode: '9780306406157' });
    expect(barcodeState(item({ status: 'okunuyor', barcode: '9780306406157' }))).toEqual({ kind: 'bekliyor', barcode: '9780306406157' });
    expect(barcodeState(item({ read: r }))).toBeNull();
  });

  it('künyedeki ISBN yanlış okunmuşsa (sağlama tutmuyor) barkoddaki yazılır', () => {
    const r = read({ title: 'Galata Kulesi', authors: ['Semavi Eyice'], badIsbns: ['9789750719388'] });
    const [row] = review([item({ read: r, barcode: '9789750719387' })], idx, 'R1');
    expect(row.kind === 'hazir' && [row.bookId, row.isbn]).toEqual(['c', '9789750719387']);
    expect(row.kind === 'hazir' && row.result?.notes).not.toContain('isbnTutmadi');
  });

  it('farklıysa kendiliğinden yazılmaz, sorulur; seçilen yazılır', () => {
    const r = read({ title: 'Galata Kulesi', authors: ['Semavi Eyice'], isbns: ['9789750719387'] });
    const [row] = review([item({ read: r, barcode: '9780306406157' })], idx, 'R1');
    expect(row.kind).toBe('aday');
    expect(row.kind === 'aday' && row.result.notes).toContain('barkodFarkli');
    expect(row.kind === 'aday' && row.result.candidates[0]?.id).toBe('c');
    expect(toPlace([row])).toEqual([]);
    const [row2] = review([item({ read: r, barcode: '9780306406157', isbnPick: '9789750719387' })], idx, 'R1');
    expect(row2.kind === 'hazir' && [row2.bookId, row2.isbn]).toEqual(['c', '9789750719387']);
    const [row3] = review([item({ read: r, barcode: '9780306406157', isbnPick: '9780306406157' })], idx, 'R1');
    expect(row3.kind === 'hazir' && [row3.bookId, row3.isbn]).toEqual(['c', '9780306406157']);
    // Kitabı elle seçerse kitap kalır ama ISBN, hangisi olduğu seçilene kadar yazılmaz
    const [row4] = review([item({ read: r, barcode: '9780306406157', choice: { kind: 'kitap', id: 'c' } })], idx, 'R1');
    expect(row4.kind === 'hazir' && [row4.bookId, row4.isbn]).toEqual(['c', null]);
  });

  it('farklıyken eşleştirme iki ISBN’e de bakar: künyedeki katalogda varsa aday olarak gelir', () => {
    const r = read({ title: 'Yarımburgaz Mağarası', isbns: ['9789750800122'] });
    const [row] = review([item({ read: r, barcode: '9780306406157' })], idx, 'R1');
    expect(row.kind === 'aday' && row.result.candidates[0]?.id).toBe('b');
    expect(row.kind === 'aday' && row.result.notes).toEqual(['barkodFarkli']);
  });

  it('künyede iki ISBN (takım + cilt): barkod hangisi olduğunu söyler, sormaya gerek kalmaz', () => {
    const r = read({ title: 'Galata Kulesi', authors: ['Semavi Eyice'], isbns: ['9789750719387', '9780306406157'] });
    const [row] = review([item({ read: r, barcode: '9780306406157' })], idx, 'R1');
    expect(row.kind === 'hazir' && row.isbn).toBe('9780306406157');
    expect(row.kind === 'hazir' && row.result?.notes).not.toContain('cokluIsbn');
  });

  it('barkod katalogdaki ISBN ile tutarsa künye adı okunmasa da kesin eşleşir', () => {
    const [row] = review([item({ read: read({ isKunye: false }), barcode: '9789750800122' })], idx, 'R1');
    expect(row.kind === 'hazir' && row.bookId).toBe('b');
    expect(row.kind === 'hazir' && row.isbn).toBeNull(); // kayıtta zaten ISBN var
  });

  it('künye okunamadı (hata) ama barkod var: barkodla eşleşir; yoksa hata kalır', () => {
    const [row] = review([item({ status: 'hata', barcode: '9789750800122' })], idx, 'R1');
    expect(row.kind === 'hazir' && row.bookId).toBe('b');
    const [row2] = review([item({ status: 'hata' })], idx, 'R1');
    expect(row2.kind).toBe('hata');
    const [row3] = review([item({ status: 'hata', barcode: '9780306406157' })], idx, 'R1');
    expect(row3.kind).toBe('yok');
  });

  it('barkod başka kitabın ISBN’i, künye adı bambaşka: kendiliğinden eşleşmez, sorulur', () => {
    const r = read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'] });
    const [row] = review([item({ read: r, barcode: '9789750800122' })], idx, 'R1');
    expect(row.kind).toBe('aday');
    expect(row.kind === 'aday' && row.result.notes).toContain('adFarkli');
  });

  it('kitapta başka ISBN varsa barkod yazılmaz (not düşülür)', () => {
    const r = read({ title: 'Yarımburgaz Mağarası', authors: ['Mehmet Özdoğan'] });
    const [row] = review([item({ read: r, barcode: '9780306406157' })], idx, 'R1');
    expect(row.kind === 'hazir' && [row.bookId, row.isbn]).toEqual(['b', null]);
    expect(row.kind === 'hazir' && row.result?.notes).toContain('isbnFarkli');
  });

  it('forma yazılacak ISBN: seçilen, tek kalan; belirsizse boş', () => {
    const r = read({ title: 'X', isbns: ['9789750719387'] });
    expect(chosenIsbn(item({ read: r }))).toBe('9789750719387');
    expect(chosenIsbn(item({ read: r, barcode: '9789750719387' }))).toBe('9789750719387');
    expect(chosenIsbn(item({ read: r, barcode: '9780306406157' }))).toBeNull(); // fark var, seçilmedi
    expect(chosenIsbn(item({ read: r, barcode: '9780306406157', isbnPick: '9780306406157' }))).toBe('9780306406157');
    expect(chosenIsbn(item({ read: r, barcode: '9780306406157', isbnPick: '9789750719387' }))).toBe('9789750719387');
    expect(chosenIsbn(item({ status: 'hata', barcode: '9780306406157' }))).toBe('9780306406157');
    const two = read({ title: 'X', isbns: ['9789750719387', '9780306406157'] });
    expect(chosenIsbn(item({ read: two }))).toBeNull();
    expect(chosenIsbn(item({ read: two, isbnPick: '9780306406157' }))).toBe('9780306406157');
  });

  it('elle seçimde de barkoddaki yazılır', () => {
    const [row] = review([item({ read: read({ title: 'Bilinmez' }), barcode: '9789750719387', choice: { kind: 'kitap', id: 'a' } })], idx, 'R1');
    expect(toPlace([row])).toEqual([{ bookId: 'a', pos: row.item.pos, isbn: '9789750719387' }]);
  });
});
