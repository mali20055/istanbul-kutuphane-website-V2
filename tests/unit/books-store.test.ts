import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Backend, RawSnapshot } from '@/lib/backend/types';

let push: (s: RawSnapshot) => void = () => {};
let pushPublic: (s: RawSnapshot) => void = () => {};
const fake: Partial<Backend> = {
  kind: 'fixture',
  subscribe(col, onSnap) {
    if (col === 'books') push = onSnap;
    if (col === 'books_public') pushPublic = onSnap;
    return () => {
      if (col === 'books') push = () => {};
      if (col === 'books_public') pushPublic = () => {};
    };
  },
  commit: () => Promise.resolve({ synced: true }),
};
vi.mock('@/lib/backend', () => ({ getBackend: () => Promise.resolve(fake) }));

const { booksStore, getCoercionReport, startLibrary, stopLibrary } = await import('@/lib/books/store');
const tick = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => stopLibrary());

describe('kitap deposu', () => {
  it('added/modified/removed değişikliklerini uygular ve artımlı olay yayar', async () => {
    const seen: number[] = [];
    const off = booksStore.onChanges((changes, map) => seen.push(changes.length, map.size));
    startLibrary('owner');
    await tick();
    push({
      changes: [
        { type: 'added', id: 'a', data: { title: 'B KİTAP', publisher: 'YAYINEVİ BİLGİSİ YOK' } },
        { type: 'added', id: 'b', data: { title: 'A KİTAP' } },
      ],
      fromCache: false,
      hasPendingWrites: false,
    });
    expect(booksStore.all().map((b) => b.id)).toEqual(['b', 'a']);
    push({ changes: [{ type: 'modified', id: 'a', data: { title: 'C KİTAP' } }], fromCache: false, hasPendingWrites: true });
    expect(booksStore.status().hasPendingWrites).toBe(true);
    push({ changes: [{ type: 'removed', id: 'b' }], fromCache: false, hasPendingWrites: false });
    off();
    expect(seen).toEqual([2, 2, 1, 2, 1, 1]);
    // "a" değiştirildiğinde publisher artık yok: zorlama raporu güncel belgeyi yansıtır
    expect(getCoercionReport()).toEqual({});
  });

  it('çıkışta (stopLibrary) dinleyici kapanır, bellek boşalır', async () => {
    startLibrary('owner');
    await tick();
    push({ changes: [{ type: 'added', id: 'a', data: { title: 'X', pages: 'yok' } }], fromCache: true, hasPendingWrites: false });
    expect(getCoercionReport()).toEqual({ pages: 1 });
    stopLibrary();
    expect(getCoercionReport()).toEqual({});
    expect(booksStore.all()).toEqual([]);
    push({ changes: [{ type: 'added', id: 'z', data: { title: 'Z' } }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all()).toEqual([]);
  });

  it('ziyaretçi modu: herkese açık parçaları kitaplara açar, fiyat yok', async () => {
    startLibrary('public');
    await tick();
    push({ changes: [{ type: 'added', id: 'gizli', data: { title: 'SAHİP', price: 9 } }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all()).toEqual([]); // books dinlenmiyor
    pushPublic({
      changes: [
        { type: 'added', id: 'p00', data: { items: { a: { title: 'A KİTAP', location: 's1' }, b: { title: 'B KİTAP' } } } },
        { type: 'added', id: 'p01', data: { items: { c: { title: 'C KİTAP', hasEmbedding: true } } } },
      ],
      fromCache: false,
      hasPendingWrites: false,
    });
    expect(booksStore.all().map((b) => b.id)).toEqual(['a', 'b', 'c']);
    expect(booksStore.get('a')?.price).toBeNull();
    expect(booksStore.get('c')?.hasEmbedding).toBe(true);
    // parçadan çıkan kitap silinir, değişen güncellenir
    pushPublic({ changes: [{ type: 'modified', id: 'p00', data: { items: { a: { title: 'A YENİ' } } } }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all().map((b) => b.title)).toEqual(['A YENİ', 'C KİTAP']);
    pushPublic({ changes: [{ type: 'removed', id: 'p01' }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all().map((b) => b.id)).toEqual(['a']);
  });

  it('restart: eldeki veri silinmez, ilk görüntü uzlaştırılır (H23)', async () => {
    startLibrary('owner');
    await tick();
    push({
      changes: [
        { type: 'added', id: 'a', data: { title: 'A' } },
        { type: 'added', id: 'b', data: { title: 'B' } },
      ],
      fromCache: false,
      hasPendingWrites: false,
    });
    const seen: string[] = [];
    const off = booksStore.onChanges((changes) => seen.push(...changes.map((c) => `${c.type}:${c.id}`)));
    booksStore.restart();
    // yeniden bağlanırken katalog boşalmaz
    expect(booksStore.all().map((b) => b.id)).toEqual(['a', 'b']);
    await tick();
    // yeni dinleyicinin ilk görüntüsü: a duruyor, b silinmiş, c yeni
    push({
      changes: [
        { type: 'added', id: 'a', data: { title: 'A2' } },
        { type: 'added', id: 'c', data: { title: 'C' } },
      ],
      fromCache: false,
      hasPendingWrites: false,
    });
    off();
    expect(seen).toEqual(['removed:b', 'modified:a', 'added:c']);
    expect(booksStore.all().map((b) => b.title)).toEqual(['A2', 'C']);
  });
});
