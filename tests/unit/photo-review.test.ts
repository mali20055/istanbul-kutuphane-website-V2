import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { countRows, review, toPlace, type ReviewItem } from '@/lib/sayim/photo-review';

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
