import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DELETE_FIELD, SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { verdictOf, type NameResult } from '@/lib/sahaf/check';
import { kunyeFromLog, MAX_ENTRIES, nextShelfPos, openEntries, parseLog, serializeLog, touch, touchShelf, type Entry } from '@/lib/isbn-entry/log';
import type { Placement } from '@/lib/sayim/mutations';
import { ATTACH_MS, isbnAgreement, kunyeTarget, routeRead } from '@/lib/isbn-entry/kunye';
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';

const commits: WriteOp[][] = [];
const raws = new Map<string, Record<string, unknown>>();
const books = new Map<string, { id: string; isbn: string; location: string; shelfPos: number | null }>();

vi.mock('@/lib/backend', () => ({ getBackend: async () => ({ commit: async (ops: WriteOp[]) => (commits.push(ops), { synced: true }) }) }));
vi.mock('@/lib/books/store', () => ({
  booksStore: { raw: (id: string) => raws.get(id), get: (id: string) => books.get(id) },
}));

const { setIsbn, undoIsbn, isbnWriteIsCurrent, IsbnWriteError } = await import('@/lib/isbn-entry/mutations');
const { writeIsbn } = await import('@/lib/sahaf/mutations');

const ISBN = '9780306406157';
const OTHER = '9789750800122';

/** Yazmayı yerel depoya yansıtır (Firestore'un yerel önbelleği gibi). */
function apply(ops: WriteOp[]) {
  for (const op of ops) {
    if (op.kind !== 'set') continue;
    const b = books.get(op.id);
    const r = raws.get(op.id) ?? {};
    const v = (op.data as Record<string, unknown>).isbn;
    if (v === DELETE_FIELD) {
      delete r.isbn;
      if (b) b.isbn = '';
    } else if (typeof v === 'string') {
      r.isbn = v;
      if (b) b.isbn = v;
    }
    raws.set(op.id, r);
  }
}

beforeEach(() => {
  commits.length = 0;
  raws.clear();
  books.clear();
  books.set('a', { id: 'a', isbn: '', location: 'R1', shelfPos: 4 });
  raws.set('a', { title: 'GALATA', location: 'R1', shelfPos: 4, android_alani: 1 });
  books.set('b', { id: 'b', isbn: '', location: '', shelfPos: null });
  raws.set('b', { title: 'BEŞ ŞEHİR', isbn: '' });
  books.set('c', { id: 'c', isbn: OTHER, location: '', shelfPos: null });
  raws.set('c', { title: 'BİZANS', isbn: '975-08-0012-X' });
});

describe('rafsız ISBN yazma', () => {
  it('yalnız isbn ve updatedAt yazılır (merge): raf ve sıraya dokunulmaz', async () => {
    const { write, saved } = setIsbn('a', ISBN);
    await saved;
    expect(commits).toEqual([[{ kind: 'set', col: 'books', id: 'a', data: { isbn: ISBN, updatedAt: SERVER_TIME }, merge: true }]]);
    expect(write.prev).toEqual({ absent: true });
  });

  it('önceki boş değer saklanır', () => {
    expect(setIsbn('b', ISBN).write.prev).toEqual({ absent: false, value: '' });
  });

  it('kayıtta başka ISBN varsa onaysız yazılmaz; onayla yazılır ve eski değer saklanır', async () => {
    expect(() => setIsbn('c', ISBN)).toThrow(IsbnWriteError);
    try {
      setIsbn('c', ISBN);
    } catch (e) {
      expect((e as InstanceType<typeof IsbnWriteError>).kind).toBe('baska');
    }
    expect(commits).toHaveLength(0);
    const { write, saved } = setIsbn('c', ISBN, { replace: true });
    await saved;
    expect(write.prev).toEqual({ absent: false, value: '975-08-0012-X' });
    expect(commits).toHaveLength(1);
  });

  it('aynı ISBN zaten yazılıysa ve kitap yoksa yazılmaz', () => {
    books.get('b')!.isbn = ISBN;
    expect(() => setIsbn('b', ISBN)).toThrow(/zaten/);
    expect(() => setIsbn('yok', ISBN)).toThrow(/bulunamadı/);
    expect(commits).toHaveLength(0);
  });

  it('geri al: alan önceden yoksa silinir, varsa eski değerine döner', async () => {
    const one = setIsbn('a', ISBN);
    await one.saved;
    apply(commits[0]);
    expect(isbnWriteIsCurrent(one.write)).toBe(true);
    expect(await undoIsbn(one.write)).toBe(true);
    expect(commits[1]).toEqual([{ kind: 'set', col: 'books', id: 'a', data: { isbn: DELETE_FIELD, updatedAt: SERVER_TIME }, merge: true }]);

    const two = setIsbn('c', ISBN, { replace: true });
    await two.saved;
    apply(commits[2]);
    expect(await undoIsbn(two.write)).toBe(true);
    expect(commits[3][0]).toMatchObject({ data: { isbn: '975-08-0012-X' } });
  });

  it('ISBN o zamandan beri değiştiyse geri alınmaz', async () => {
    const { write, saved } = setIsbn('a', ISBN);
    await saved;
    books.get('a')!.isbn = OTHER;
    expect(isbnWriteIsCurrent(write)).toBe(false);
    expect(await undoIsbn(write)).toBe(false);
    expect(commits).toHaveLength(1);
  });

  it('Sahaf modu aynı yazmayı kullanır: kayıtta ISBN varsa asla yazmaz', async () => {
    await expect(writeIsbn('c', ISBN)).rejects.toThrow(IsbnWriteError);
    const r = await writeIsbn('b', ISBN);
    expect(r.synced).toBe(true);
    apply(commits[0]);
    expect(await r.undo()).toBe(true);
    expect(commits[1][0]).toMatchObject({ data: { isbn: '' } });
  });
});

describe('rafsız ISBN girişi: oturum listesi', () => {
  let n = 0;
  const id = () => `e${++n}`;
  beforeEach(() => {
    n = 0;
  });

  it('yeni ISBN yeni satır açar, başa gelir', () => {
    const a = touch([], ISBN, 1, id);
    const b = touch(a.list, OTHER, 2, id);
    expect(b.list.map((e) => e.isbn)).toEqual([OTHER, ISBN]);
    expect(b.id).toBe('e2');
  });

  it('kitap seçilmemiş satır yeniden okutulunca başa gelir ve açılır; geri alınmış satır da', () => {
    let { list } = touch([], ISBN, 1, id);
    list = touch(list, OTHER, 2, id).list;
    list = list.map((e) => (e.isbn === ISBN ? { ...e, status: 'geri' as const, bookId: 'a', prev: { absent: true as const } } : e));
    const r = touch(list, ISBN, 3, id);
    expect(r.id).toBe('e1');
    expect(r.list[0]).toEqual({ id: 'e1', isbn: ISBN, at: 3, status: 'acik', saving: false, queued: false });
    expect(r.list).toHaveLength(2);
  });

  it('yazılmış satır yeniden okutulunca yeni satır açılmaz, o başa gelir', () => {
    let { list } = touch([], ISBN, 1, id);
    list = list.map((e) => ({ ...e, status: 'yazildi' as const, bookId: 'a', prev: { absent: true as const } }));
    list = touch(list, OTHER, 2, id).list;
    const r = touch(list, ISBN, 3, id);
    expect(r.id).toBe('e1');
    expect(r.list[0]).toMatchObject({ status: 'yazildi', bookId: 'a', at: 3 });
    expect(r.list).toHaveLength(2);
  });

  it('liste saklanıp okunur; bozuk satırlar atlanır, "kaydediliyor" saklanmaz', () => {
    const list: Entry[] = [
      { id: 'x', isbn: ISBN, at: 5, status: 'yazildi', bookId: 'a', prev: { absent: true }, saving: true, queued: true },
      { id: 'y', isbn: OTHER, at: 4, status: 'acik' },
    ];
    const back = parseLog(serializeLog(list));
    expect(back).toEqual([
      { id: 'x', isbn: ISBN, at: 5, status: 'yazildi', bookId: 'a', prev: { absent: true }, queued: true },
      { id: 'y', isbn: OTHER, at: 4, status: 'acik' },
    ]);
    expect(parseLog('bozuk')).toEqual([]);
    expect(parseLog('{"a":1}')).toEqual([]);
    expect(parseLog(JSON.stringify([{ id: 'z', isbn: '123' }, null, { id: 'w', isbn: ISBN, status: 'bilinmez' }]))).toEqual([{ id: 'w', isbn: ISBN, at: 0, status: 'acik' }]);
  });

  it('geri alma bilgisi eksik yazılmış satır açık sayılır (yanlışlıkla geri alma yapılmasın)', () => {
    expect(parseLog(JSON.stringify([{ id: 'x', isbn: ISBN, status: 'yazildi', bookId: 'a' }]))[0].status).toBe('acik');
  });

  it('liste en çok MAX_ENTRIES satır tutar', () => {
    let list: Entry[] = [];
    for (let i = 0; i < MAX_ENTRIES + 20; i++) list = touch(list, String(9780000000000 + i), i, id).list;
    expect(list).toHaveLength(MAX_ENTRIES);
    expect(parseLog(serializeLog(list))).toHaveLength(MAX_ENTRIES);
  });

  it('açık kalanlar: yazılmamış ve ISBN’i katalogda kayıtlı olmayanlar', () => {
    const list: Entry[] = [
      { id: '1', isbn: ISBN, at: 1, status: 'acik' },
      { id: '2', isbn: OTHER, at: 1, status: 'acik' },
      { id: '3', isbn: '9789754587470', at: 1, status: 'yazildi', bookId: 'a', prev: { absent: true } },
      { id: '4', isbn: '9789750719387', at: 1, status: 'hata' },
    ];
    expect(openEntries(list, (i) => i === OTHER).map((e) => e.id)).toEqual(['1', '4']);
  });
});

describe('okutulan ISBN’in sonucu (Sahaf ile ortak)', () => {
  const look = (done: boolean, all: string, offline = false) => ({ done, offline, status: { google: all, openlibrary: all } });
  const adiyla: NameResult = { kind: 'adiyla', ids: ['a'], writeIsbn: ISBN, otherIsbn: false, info: { title: 'x', subtitle: '', authors: [], publisher: '', year: null } };
  const benzer: NameResult = { kind: 'benzer', candidates: [], info: adiyla.info };
  const eslesmedi: NameResult = { kind: 'eslesmedi', info: adiyla.info };

  it('katalog yüklenmeden sonuç yok; ISBN kayıtlıysa var', () => {
    expect(verdictOf({ catalogReady: false, exact: 1, name: null, look: null })).toBe('yukleniyor');
    expect(verdictOf({ catalogReady: true, exact: 2, name: null, look: null })).toBe('var');
  });

  it('ad tutarsa kaynakların hepsi beklenmez; zayıf sonuç son yanıtı bekler', () => {
    expect(verdictOf({ catalogReady: true, exact: 0, name: adiyla, look: look(false, 'loading') })).toBe('adiyla');
    expect(verdictOf({ catalogReady: true, exact: 0, name: benzer, look: look(false, 'loading') })).toBe('bakiliyor');
    expect(verdictOf({ catalogReady: true, exact: 0, name: benzer, look: look(true, 'found') })).toBe('benzer');
    expect(verdictOf({ catalogReady: true, exact: 0, name: eslesmedi, look: look(true, 'found') })).toBe('eslesmedi');
  });

  it('kaynaklar bilmiyorsa ya da ulaşılamıyorsa ayrı ayrı söylenir', () => {
    expect(verdictOf({ catalogReady: true, exact: 0, name: null, look: look(true, 'empty') })).toBe('bilinmiyor');
    expect(verdictOf({ catalogReady: true, exact: 0, name: null, look: look(true, 'failed') })).toBe('ulasilamadi');
    expect(verdictOf({ catalogReady: true, exact: 0, name: null, look: look(true, 'failed', true) })).toBe('baglanti');
  });
});

describe('künye fotoğrafı (K-57)', () => {
  const read = (p: Partial<KunyeRead> = {}): KunyeRead => ({ ...EMPTY_READ, isKunye: true, confidence: 'yuksek', title: 'Galata Kulesi', authors: ['Ali Veli'], ...p });
  const entry = (p: Partial<Entry> = {}): Entry => ({ id: 'e', isbn: ISBN, at: 1_000, status: 'acik', ...p });
  const none = () => false;

  it('künye az önce okutulan, kitap seçilmemiş karta bağlanır', () => {
    expect(kunyeTarget(entry(), 1_000 + ATTACH_MS, none)).toBe('e');
    expect(kunyeTarget(entry({ status: 'geri' }), 2_000, none)).toBe('e');
    expect(kunyeTarget(entry({ status: 'hata' }), 2_000, none)).toBe('e');
  });

  it('yeni kitap sayılır: kart yok, yazılmış, ISBN kayıtlı, süre geçmiş ya da künyesi zaten var', () => {
    expect(kunyeTarget(null, 2_000, none)).toBeNull();
    expect(kunyeTarget(entry({ status: 'yazildi', bookId: 'a', prev: { absent: true } }), 2_000, none)).toBeNull();
    expect(kunyeTarget(entry(), 2_000, (i) => i === ISBN)).toBeNull();
    expect(kunyeTarget(entry(), 1_001 + ATTACH_MS, none)).toBeNull();
    expect(kunyeTarget(entry({ kunye: read() }), 2_000, none)).toBeNull();
  });

  it('kartın kendi düğmesiyle istenince süre ve önceki künye bakılmaz (yeniden çekim); yazılmış kart yine olmaz', () => {
    expect(kunyeTarget(entry({ kunye: read() }), 1_000 + 10 * ATTACH_MS, none, 'e')).toBe('e');
    expect(kunyeTarget(entry({ status: 'yazildi', bookId: 'a', prev: { absent: true } }), 2_000, none, 'e')).toBeNull();
    expect(kunyeTarget(entry({ kunye: read() }), 2_000, none, 'baska')).toBeNull();
  });

  it('okunamayan künye hiçbir yere bağlanmaz', () => {
    expect(routeRead(entry(), { ...EMPTY_READ, isKunye: true })).toEqual({ kind: 'okunamadi' });
    expect(routeRead(null, { ...EMPTY_READ, badIsbns: ['9789750000000'] })).toEqual({ kind: 'okunamadi' });
  });

  it('künyede ISBN yoksa ya da okutulanla aynıysa karta bağlanır', () => {
    expect(routeRead(entry(), read())).toEqual({ kind: 'bagla', id: 'e' });
    expect(routeRead(entry(), read({ isbns: [OTHER, ISBN] }))).toEqual({ kind: 'bagla', id: 'e' });
  });

  it('künyedeki ISBN okutulandan farklıysa künye başka kitabındır: bağlanmaz, ayrı açılır', () => {
    expect(routeRead(entry(), read({ isbns: [OTHER] }))).toEqual({ kind: 'yeni', isbn: OTHER, ayri: ISBN });
    expect(routeRead(entry(), read({ isbns: [OTHER, '9789754587470'] }))).toEqual({ kind: 'bekle', isbns: [OTHER, '9789754587470'], ayri: ISBN });
  });

  it('künye çekilip barkod sonra okutulduysa (bekleyen künye) ISBN farklı olsa da bağlanır', () => {
    expect(routeRead(entry(), read({ isbns: [OTHER] }), { bound: true })).toEqual({ kind: 'bagla', id: 'e' });
  });

  it('hedefsiz künye: tek ISBN’le okutma açılır; ISBN yoksa ya da birden çoksa barkod beklenir', () => {
    expect(routeRead(null, read({ isbns: [ISBN] }))).toEqual({ kind: 'yeni', isbn: ISBN });
    expect(routeRead(null, read())).toEqual({ kind: 'bekle', isbns: [] });
    expect(routeRead(null, read({ isbns: [ISBN, OTHER] }))).toEqual({ kind: 'bekle', isbns: [ISBN, OTHER] });
    // Ad okunmadı ama ISBN okundu: yine işe yarar
    expect(routeRead(null, read({ title: null, isbns: [ISBN] }))).toEqual({ kind: 'yeni', isbn: ISBN });
  });

  it('künyedeki ISBN ile okutulanın uyumu', () => {
    expect(isbnAgreement(entry())).toBeNull();
    expect(isbnAgreement(entry({ kunye: read({ isbns: [ISBN] }), fromKunye: true }))).toBe('kunyeden');
    expect(isbnAgreement(entry({ kunye: read({ isbns: [ISBN] }) }))).toBe('ayni');
    expect(isbnAgreement(entry({ kunye: read() }))).toBe('yok');
    expect(isbnAgreement(entry({ kunye: read({ isbns: [OTHER] }) }))).toBe('farkli');
  });

  it('künye listeyle saklanır; bozuk ya da boş künye atlanır; form okutmanın künyesini bulur', () => {
    const list: Entry[] = [entry({ kunye: read({ isbns: [ISBN] }), fromKunye: true }), entry({ id: 'f', isbn: OTHER })];
    const raw = serializeLog(list);
    const back = parseLog(raw);
    expect(back[0].kunye).toEqual(read({ isbns: [ISBN] }));
    expect(back[0].fromKunye).toBe(true);
    expect(back[1].kunye).toBeUndefined();
    expect(kunyeFromLog(raw, 'e')?.title).toBe('Galata Kulesi');
    expect(kunyeFromLog(raw, 'f')).toBeNull();
    expect(kunyeFromLog(null, 'e')).toBeNull();
    const bad = parseLog(JSON.stringify([{ id: 'x', isbn: ISBN, kunye: { title: '', isbns: ['123'] } }, { id: 'y', isbn: ISBN, kunye: 'metin' }]));
    expect(bad.map((e) => e.kunye)).toEqual([undefined, undefined]);
  });

  it('yeniden okutulan satır künyesini korur', () => {
    const list: Entry[] = [entry({ status: 'geri', bookId: 'a', prev: { absent: true }, kunye: read() })];
    expect(touch(list, ISBN, 5, () => 'n').list[0].kunye?.title).toBe('Galata Kulesi');
  });
});

describe('raflı okutma (K-58)', () => {
  let n = 0;
  const id = () => `r${++n}`;
  beforeEach(() => {
    n = 0;
  });
  const placement = (bookId: string, shelfId: string, pos: number): Placement => ({ bookId, shelfId, pos, isbn: null, prev: { absent: ['location', 'shelfPos'] } });

  it('yeni ISBN rafın satırı olur, sıra alır', () => {
    const r = touchShelf([], ISBN, 1, id, 'A1', () => 7);
    expect(r.list[0]).toEqual({ id: 'r1', isbn: ISBN, at: 1, status: 'acik', shelfId: 'A1', pos: 7 });
  });

  it('kitap seçilmemiş satır aynı rafta yeniden okutulunca sırası korunur; başka rafta yeni sıra alır', () => {
    let list = touchShelf([], ISBN, 1, id, 'A1', () => 3).list;
    list = touchShelf(list, OTHER, 2, id, 'A1', () => 4).list;
    const same = touchShelf(list, ISBN, 3, id, 'A1', () => 99);
    expect(same.list[0]).toMatchObject({ id: 'r1', shelfId: 'A1', pos: 3, at: 3, status: 'acik' });
    const moved = touchShelf(list, ISBN, 3, id, 'B2', () => 1);
    expect(moved.list[0]).toMatchObject({ id: 'r1', shelfId: 'B2', pos: 1 });
    expect(moved.list).toHaveLength(2);
  });

  it('bu rafa konmuş satır yeniden okutulunca başa gelir; başka rafa konmuş satır yeniden kullanılmaz', () => {
    const placed: Entry = { id: 'p', isbn: ISBN, at: 1, status: 'yazildi', bookId: 'a', shelfId: 'A1', pos: 2, placement: placement('a', 'A1', 2) };
    const again = touchShelf([placed], ISBN, 5, id, 'A1', () => 9);
    expect(again.id).toBe('p');
    expect(again.list).toHaveLength(1);
    expect(again.list[0]).toMatchObject({ status: 'yazildi', pos: 2, at: 5 });
    const other = touchShelf([placed], ISBN, 5, id, 'B2', () => 9);
    expect(other.id).toBe('r1');
    expect(other.list[0]).toEqual({ id: 'r1', isbn: ISBN, at: 5, status: 'acik', shelfId: 'B2', pos: 9 });
    expect(other.list[1]).toBe(placed);
  });

  it('geri alınmış raflı satır yeniden açılınca geri alma kaydı ve eski raf bilgisi temizlenir', () => {
    const undone: Entry = { id: 'u', isbn: ISBN, at: 1, status: 'geri', bookId: 'a', shelfId: 'A1', pos: 2, placement: placement('a', 'A1', 2), from: 'C3' };
    const r = touchShelf([undone], ISBN, 4, id, 'A1', () => 9);
    expect(r.list[0]).toEqual({ id: 'u', isbn: ISBN, at: 4, status: 'acik', shelfId: 'A1', pos: 2, saving: false, queued: false });
  });

  it('rafsız okutma raflı satırı yeniden açarsa satır rafsız olur', () => {
    const list = touchShelf([], ISBN, 1, id, 'A1', () => 3).list;
    const r = touch(list, ISBN, 2, id);
    expect(r.list[0]).toEqual({ id: 'r1', isbn: ISBN, at: 2, status: 'acik', saving: false, queued: false });
  });

  it('sıradaki numara: kayıtlardaki ve bu cihazda ayrılmış sıraların en büyüğünden sonra', () => {
    const list: Entry[] = [
      { id: '1', isbn: ISBN, at: 1, status: 'acik', shelfId: 'A1', pos: 6 },
      { id: '2', isbn: OTHER, at: 1, status: 'geri', bookId: 'b', shelfId: 'A1', pos: 8, placement: placement('b', 'A1', 8) },
      { id: '3', isbn: '9789754587470', at: 1, status: 'acik', shelfId: 'B2', pos: 40 },
      { id: '4', isbn: '9789750719387', at: 1, status: 'acik' },
    ];
    expect(nextShelfPos(list, 'A1', 3)).toBe(9);
    expect(nextShelfPos(list, 'A1', 12)).toBe(12);
    expect(nextShelfPos(list, 'C9', 1)).toBe(1);
    expect(nextShelfPos([], 'A1', 5)).toBe(5);
  });

  it('raflı satırlar saklanıp okunur; barkodsuz satır yalnız rafa konmuşsa kalır', () => {
    const list: Entry[] = [
      { id: 'a', isbn: ISBN, at: 3, status: 'yazildi', bookId: 'k1', shelfId: 'A1', pos: 4, placement: placement('k1', 'A1', 4), from: 'C3' },
      { id: 'b', isbn: '', at: 2, status: 'yazildi', bookId: 'k2', shelfId: 'A1', pos: 5, placement: placement('k2', 'A1', 5) },
      { id: 'c', isbn: OTHER, at: 1, status: 'acik', shelfId: 'A1', pos: 6 },
    ];
    expect(parseLog(serializeLog(list))).toEqual(list);
    const bad = [
      { id: 'd', isbn: '', status: 'acik', shelfId: 'A1', pos: 1 },
      { id: 'e', isbn: '', status: 'yazildi', bookId: 'k', pos: 1 },
      { id: 'f', isbn: ISBN, status: 'yazildi', bookId: 'k', shelfId: 'A1', pos: 2, prev: { absent: true } },
      { id: 'g', isbn: ISBN, status: 'acik', shelfId: 'A1', pos: -3, placement: { bookId: 'k' } },
    ];
    expect(parseLog(JSON.stringify(bad))).toEqual([
      // Raflı satırın geri alma kaydı yok: açık sayılır
      { id: 'f', isbn: ISBN, at: 0, status: 'acik', bookId: 'k', prev: { absent: true }, shelfId: 'A1', pos: 2 },
      { id: 'g', isbn: ISBN, at: 0, status: 'acik', shelfId: 'A1' },
    ]);
  });

  it('barkodsuz satırlar "kitap seçilmedi" sayılmaz', () => {
    const list: Entry[] = [
      { id: 'b', isbn: '', at: 2, status: 'geri', bookId: 'k2', shelfId: 'A1', pos: 5, placement: placement('k2', 'A1', 5) },
      { id: 'c', isbn: OTHER, at: 1, status: 'acik', shelfId: 'A1', pos: 6 },
    ];
    expect(openEntries(list, () => false).map((e) => e.id)).toEqual(['c']);
  });
});
