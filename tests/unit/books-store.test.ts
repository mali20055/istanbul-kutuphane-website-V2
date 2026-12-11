import { afterEach, describe, expect, it } from 'vitest';
import { getCoercionReport, onBookChanges, startBooks, stopBooks } from '@/lib/books/store';
import type { BooksSource, RawSnapshot } from '@/lib/data-source/types';

function fakeSource() {
  let push: (s: RawSnapshot) => void = () => {};
  const source: BooksSource = {
    subscribe(onSnap) {
      push = onSnap;
      return () => {
        push = () => {};
      };
    },
  };
  return { source, push: (s: RawSnapshot) => push(s) };
}

afterEach(() => stopBooks());

describe('BooksStore', () => {
  it('added/modified/removed değişikliklerini uygular ve artımlı olay yayar', () => {
    const { source, push } = fakeSource();
    const seen: number[] = [];
    const off = onBookChanges((changes, books) => seen.push(changes.length, books.size));
    startBooks(source);
    push({
      changes: [
        { type: 'added', id: 'a', data: { title: 'B KİTAP', publisher: 'YAYINEVİ BİLGİSİ YOK' } },
        { type: 'added', id: 'b', data: { title: 'A KİTAP' } },
      ],
      fromCache: false,
      hasPendingWrites: false,
    });
    push({ changes: [{ type: 'modified', id: 'a', data: { title: 'C KİTAP' } }], fromCache: false, hasPendingWrites: true });
    push({ changes: [{ type: 'removed', id: 'b' }], fromCache: false, hasPendingWrites: false });
    off();
    expect(seen).toEqual([2, 2, 1, 2, 1, 1]);
    // "a" değiştirildiğinde publisher artık yok: zorlama raporu güncel belgeyi yansıtır
    expect(getCoercionReport()).toEqual({});
  });

  it('çıkışta (stopBooks) dinleyici kapanır, bellek boşalır', () => {
    const { source, push } = fakeSource();
    startBooks(source);
    push({ changes: [{ type: 'added', id: 'a', data: { title: 'X', pages: 'yok' } }], fromCache: true, hasPendingWrites: false });
    expect(getCoercionReport()).toEqual({ pages: 1 });
    stopBooks();
    expect(getCoercionReport()).toEqual({});
    // kapanmış dinleyiciye gelen veri yok sayılır
    push({ changes: [{ type: 'added', id: 'z', data: { title: 'Z' } }], fromCache: false, hasPendingWrites: false });
    expect(getCoercionReport()).toEqual({});
  });
});
