import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DELETE_FIELD, SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { verdictOf, type NameResult } from '@/lib/sahaf/check';
import { MAX_ENTRIES, openEntries, parseLog, serializeLog, touch, type Entry } from '@/lib/isbn-entry/log';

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
