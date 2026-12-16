import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DELETE_FIELD, SERVER_TIME, isPlainObject, type WriteOp } from '@/lib/backend/types';

const commits: WriteOp[][] = [];
const raws = new Map<string, Record<string, unknown>>();
const books: { id: string; location: string; shelfPos: number | null; isbn: string }[] = [];
const shelves = new Map<string, { pending: { key: string; isbn: string; pos: number | null; at: number }[] }>();

vi.mock('@/lib/backend', () => ({ getBackend: async () => ({ commit: async (ops: WriteOp[]) => void commits.push(ops) }) }));
vi.mock('@/lib/books/store', () => ({
  booksStore: { raw: (id: string) => raws.get(id), all: () => books, get: (id: string) => books.find((b) => b.id === id) },
  shelvesStore: { get: (id: string) => shelves.get(id) },
}));

const { addPending, nextPos, placeBook, placementIsCurrent, undoPlacement } = await import('@/lib/sayim/mutations');

beforeEach(() => {
  commits.length = 0;
  raws.clear();
  books.length = 0;
  shelves.clear();
});

describe('raf sayımı yazmaları', () => {
  it('sıradaki numara: raftaki en büyük sıra ve bekleyenler dikkate alınır', () => {
    books.push({ id: 'a', location: 'R1', shelfPos: 4, isbn: '' }, { id: 'b', location: 'R2', shelfPos: 9, isbn: '' });
    shelves.set('R1', { pending: [{ key: 'k', isbn: '9780306406157', pos: 6, at: 1 }] });
    expect(nextPos('R1')).toBe(7);
    expect(nextPos('R1', 10)).toBe(11);
    expect(nextPos('BOS')).toBe(1);
  });

  it('yerleştirme yalnız isbn/location/shelfPos/updatedAt yazar (merge)', async () => {
    raws.set('x', { title: 'GALATA', isbn: '', android_alani: 1 });
    await placeBook('x', 'R1', 3, '9780306406157').saved;
    expect(commits[0]).toEqual([
      { kind: 'set', col: 'books', id: 'x', data: { location: 'R1', shelfPos: 3, updatedAt: SERVER_TIME, isbn: '9780306406157' }, merge: true },
    ]);
  });

  it('ISBN yoksa ISBN alanına dokunulmaz', async () => {
    await placeBook('x', 'R1', 1, null).saved;
    expect(commits[0][0]).toMatchObject({ data: { location: 'R1', shelfPos: 1 } });
    expect((commits[0][0] as { data: object }).data).not.toHaveProperty('isbn');
  });

  it('geri al: önceki değerler döner, önceden olmayan alanlar silinir', async () => {
    raws.set('x', { title: 'GALATA', isbn: '', location: 'ESKI' });
    const { placement, saved } = placeBook('x', 'R1', 3, '9780306406157');
    await saved;
    await undoPlacement(placement);
    expect(commits[1][0]).toEqual({
      kind: 'set',
      col: 'books',
      id: 'x',
      data: { updatedAt: SERVER_TIME, isbn: '', location: 'ESKI', shelfPos: DELETE_FIELD },
      merge: true,
    });
  });

  it('bayat geri alma: kitap o zamandan beri başka yere konduysa yerleştirme güncel sayılmaz', () => {
    raws.set('x', { title: 'GALATA', location: 'ESKI' });
    const { placement } = placeBook('x', 'R1', 3, null);
    books.push({ id: 'x', location: 'R1', shelfPos: 3, isbn: '' });
    expect(placementIsCurrent(placement)).toBe(true);
    books[0].location = 'R2';
    expect(placementIsCurrent(placement)).toBe(false);
    books[0].location = 'R1';
    books[0].shelfPos = 7;
    expect(placementIsCurrent(placement)).toBe(false);
  });

  it('bekleyen okutma raf belgesine iç içe harita olarak yazılır; eşleşince aynı işlemde silinir', async () => {
    const { key, saved } = addPending('R1', '9780306406157', 5);
    await saved;
    expect(commits[0][0]).toEqual({ kind: 'set', col: 'shelves', id: 'R1', data: { pending: { [key]: { isbn: '9780306406157', pos: 5, at: SERVER_TIME } } }, merge: true });
    await placeBook('x', 'R1', 5, '9780306406157', key).saved;
    expect(commits[1][1]).toEqual({ kind: 'set', col: 'shelves', id: 'R1', data: { pending: { [key]: DELETE_FIELD } }, merge: true });
  });

  it('düz nesne denetimi: Timestamp benzeri sınıf örnekleri ve diziler iç içe çevrilmez', () => {
    class Ts {
      seconds = 1;
    }
    expect(isPlainObject({ a: 1 })).toBe(true);
    expect(isPlainObject(new Ts())).toBe(false);
    expect(isPlainObject([1])).toBe(false);
    expect(isPlainObject(null)).toBe(false);
  });
});
