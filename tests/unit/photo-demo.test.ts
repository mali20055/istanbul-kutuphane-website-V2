import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { toBook } from '@/lib/books/schema';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { buildMatchIndex } from '@/lib/sayim/photo-match';
import { review, toPlace, type ReviewItem } from '@/lib/sayim/photo-review';
import {
  addDemoBook,
  DEMO_SHELF_ID,
  demoBooks,
  demoNextPos,
  demoReset,
  demoSave,
  demoUndo,
  EMPTY_DEMO,
  isDemoId,
  removeDemoBook,
  type DemoState,
} from '@/lib/sayim/photo-demo';

const read = (r: Partial<KunyeRead>): KunyeRead => ({ ...EMPTY_READ, isKunye: true, confidence: 'yuksek', ...r });
let n = 0;
const item = (p: Partial<ReviewItem>): ReviewItem => ({ id: `f${++n}`, pos: n, status: 'okundu', read: null, choice: null, isbnPick: null, savedBook: null, ...p });

function home(): { state: DemoState; ids: string[] } {
  let state = EMPTY_DEMO;
  const ids: string[] = [];
  for (const b of [
    { title: 'Tutunamayanlar', author: 'Oğuz Atay', publisher: 'İletişim' },
    { title: 'Kürk Mantolu Madonna', author: 'Sabahattin Ali', publisher: 'YKY', year: '2019' },
    { title: 'Saatleri Ayarlama Enstitüsü', author: 'Ahmet Hamdi Tanpınar', isbn: '9789759951849' },
  ]) {
    const r = addDemoBook(state, b);
    state = r.state;
    ids.push(r.id!);
  }
  return { state, ids };
}

describe('fotoğrafla sayım denemesi', () => {
  it('evdeki kitap: ad zorunlu, boşluklar temizlenir, geçersiz ISBN ve yıl alınmaz', () => {
    expect(addDemoBook(EMPTY_DEMO, { title: '   ' }).id).toBeNull();
    const { state, id } = addDemoBook(EMPTY_DEMO, { title: '  İstanbul   Hatırası ', author: ' Ahmet Ümit ', year: 'abc', isbn: '9789750719386' });
    const b = state.books[0];
    expect(isDemoId(id!)).toBe(true);
    expect(b).toMatchObject({ title: 'İstanbul Hatırası', author: 'Ahmet Ümit', year: null, isbn: '', pos: null, source: 'elle' });
    // ISBN-10 13 haneye çevrilir
    expect(addDemoBook(EMPTY_DEMO, { title: 'X', isbn: '975-08-0001-X' }).state.books[0].isbn).toBe('9789750800016');
  });

  it('deneme kitapları katalog kaydı biçiminde; rafa konanın yeri deneme rafı', () => {
    const { state, ids } = home();
    const placed = demoSave(state, [{ bookId: ids[0], pos: 1, isbn: null }], ['f']);
    const books = demoBooks(placed);
    expect(books[0]).toMatchObject({ id: ids[0], title: 'Tutunamayanlar', author: 'Oğuz Atay', authors: ['Oğuz Atay'], location: DEMO_SHELF_ID, shelfPos: 1 });
    expect(books[1]).toMatchObject({ location: '', shelfPos: null, year: 2019 });
  });

  it('künye okuması elle yazılan ev kitabıyla eşleşir; kaydet yalnız deneme kaydına sıra ve ISBN yazar', () => {
    const { state, ids } = home();
    const catalog = [toBook('k1', { title: 'BİZANS İSTANBULU', author: 'DOĞAN KUBAN', publisher: 'P', year: 2004 }).book];
    const idx = buildMatchIndex([...catalog, ...demoBooks(state)]);
    const items = [
      item({ pos: 1, read: read({ title: 'Tutunamayanlar', authors: ['Oğuz Atay'], publisher: 'İletişim Yayınları', isbns: ['9789754700114'] }) }),
      item({ pos: 2, read: read({ title: 'Bizans İstanbulu', authors: ['Doğan Kuban'] }) }),
      item({ pos: 3, read: read({ title: 'Kuantum Fiziği', authors: ['Ali Veli'] }) }),
    ];
    const rows = review(items, idx, DEMO_SHELF_ID);
    expect(rows.map((r) => r.kind)).toEqual(['hazir', 'hazir', 'yok']);
    const plan = toPlace(rows);
    expect(plan).toEqual([
      { bookId: ids[0], pos: 1, isbn: '9789754700114' },
      { bookId: 'k1', pos: 2, isbn: null },
    ]);

    const saved = demoSave(state, plan, [items[0].id, items[1].id]);
    expect(saved.books.find((b) => b.id === ids[0])).toMatchObject({ pos: 1, savedIsbn: '9789754700114', isbn: '' });
    // Katalog kitabı: yalnız not; deneme durumunda kitap kaydı yok
    expect(saved.results).toEqual({ k1: { pos: 2, isbn: null } });
    expect(saved.books.some((b) => b.id === 'k1')).toBe(false);
    expect(demoNextPos(saved)).toBe(3);
    // Kayıtta zaten ISBN varsa üstüne yazılmaz
    const typed = demoSave(state, [{ bookId: ids[2], pos: 4, isbn: '9789750800122' }], []);
    expect(typed.books[2]).toMatchObject({ isbn: '9789759951849', savedIsbn: '' });
  });

  it('aynı kitap iki kez kaydedilemez', () => {
    const { state, ids } = home();
    expect(() => demoSave(state, [{ bookId: ids[0], pos: 1, isbn: null }, { bookId: ids[0], pos: 2, isbn: null }], [])).toThrow();
  });

  it('geri al: sıra, ISBN ve notlar kayıttan önceki haline döner', () => {
    const { state, ids } = home();
    const first = demoSave(state, [{ bookId: ids[1], pos: 1, isbn: null }], ['a']);
    const second = demoSave(first, [{ bookId: ids[0], pos: 2, isbn: '9789754700114' }, { bookId: 'k9', pos: 3, isbn: null }], ['b', 'c']);
    expect(second.last?.items).toEqual(['b', 'c']);
    const undone = demoUndo(second);
    expect(undone.last).toBeNull();
    expect(undone.books[0]).toMatchObject({ pos: null, savedIsbn: '' });
    expect(undone.books[1]).toMatchObject({ pos: 1 });
    expect(undone.results).toEqual({});
    expect(demoUndo(undone)).toBe(undone);
  });

  it('sıfırla: deneme kayıtları silinir, evdeki kitaplar ve elle yazılan ISBN kalır; sil yalnız o kitabı siler', () => {
    const { state, ids } = home();
    const saved = demoSave(state, [{ bookId: ids[0], pos: 1, isbn: '9789754700114' }, { bookId: 'k1', pos: 2, isbn: null }], ['a']);
    const reset = demoReset(saved);
    expect(reset.books).toHaveLength(3);
    expect(reset.books.every((b) => b.pos === null && b.savedIsbn === '')).toBe(true);
    expect(reset.books[2].isbn).toBe('9789759951849');
    expect(reset.results).toEqual({});
    expect(reset.last).toBeNull();
    expect(demoNextPos(reset)).toBe(1);
    expect(removeDemoBook(reset, ids[1]).books.map((b) => b.id)).toEqual([ids[0], ids[2]]);
  });

  it('deneme modülü veri katmanına bağlanmaz (kitaplığa yazamaz)', () => {
    const src = readFileSync(join(process.cwd(), 'lib/sayim/photo-demo.ts'), 'utf8');
    const imports = [...src.matchAll(/^import\s+(?!type\b)[^;]*?from\s+'([^']+)'/gm)].map((m) => m[1]);
    expect(imports.sort()).toEqual(['@/lib/books/schema', '@/lib/isbn']);
    expect(src).not.toMatch(/getBackend|firebase|booksStore|placeMany|commit\(/);
  });
});
