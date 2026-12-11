import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Backend, RawSnapshot } from '@/lib/backend/types';

let push: (s: RawSnapshot) => void = () => {};
const fake: Partial<Backend> = {
  kind: 'fixture',
  subscribe(col, onSnap) {
    if (col === 'books') push = onSnap;
    return () => {
      if (col === 'books') push = () => {};
    };
  },
};
vi.mock('@/lib/backend', () => ({ getBackend: () => Promise.resolve(fake) }));

const { booksStore, getCoercionReport, startLibrary, stopLibrary } = await import('@/lib/books/store');
const tick = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => stopLibrary());

describe('kitap deposu', () => {
  it('added/modified/removed değişikliklerini uygular ve artımlı olay yayar', async () => {
    const seen: number[] = [];
    const off = booksStore.onChanges((changes, map) => seen.push(changes.length, map.size));
    startLibrary();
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
    startLibrary();
    await tick();
    push({ changes: [{ type: 'added', id: 'a', data: { title: 'X', pages: 'yok' } }], fromCache: true, hasPendingWrites: false });
    expect(getCoercionReport()).toEqual({ pages: 1 });
    stopLibrary();
    expect(getCoercionReport()).toEqual({});
    expect(booksStore.all()).toEqual([]);
    push({ changes: [{ type: 'added', id: 'z', data: { title: 'Z' } }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all()).toEqual([]);
  });
});
