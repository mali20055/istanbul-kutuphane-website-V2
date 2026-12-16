import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Backend, RawSnapshot } from '@/lib/backend/types';

let push: (s: RawSnapshot) => void = () => {};
let pushPublic: (s: RawSnapshot) => void = () => {};
const subscribed: string[] = [];
const fake: Partial<Backend> = {
  kind: 'fixture',
  subscribe(col, onSnap) {
    subscribed.push(col);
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
// Ziyaretçi kataloğu CDN'den (Paket C): kaynak sahte, her parça için anlık görüntü elle verilir
const cdnPush: Record<string, (s: RawSnapshot) => void> = {};
let cdnFail: ((e: Error) => void) | null = null;
vi.mock('@/lib/books/cdn-source', () => ({
  cdnSource: (part: string) => ({
    direct: (onSnap: (s: RawSnapshot) => void) => {
      cdnPush[part] = onSnap;
      return () => delete cdnPush[part];
    },
  }),
  onCatalogFailure: (cb: (e: Error) => void) => {
    cdnFail = cb;
    return () => {
      if (cdnFail === cb) cdnFail = null;
    };
  },
}));

const { booksStore, hallsStore, getCoercionReport, startLibrary, stopLibrary } = await import('@/lib/books/store');
const { publicBooksSource } = await import('@/lib/books/public-sync');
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

  it('ziyaretçi modu: kitap, salon ve raf CDN kaynağından; arka uç (Firebase) hiç dinlenmez', async () => {
    subscribed.length = 0;
    startLibrary('public');
    await tick();
    expect(Object.keys(cdnPush).sort()).toEqual(['books', 'halls', 'shelves']);
    expect(subscribed).toEqual([]);
    cdnPush.books({ changes: [{ type: 'added', id: 'a', data: { title: 'A KİTAP' } }], fromCache: true, hasPendingWrites: false });
    cdnPush.halls({ changes: [{ type: 'added', id: 'h1', data: { name: 'Salon' } }], fromCache: true, hasPendingWrites: false });
    expect(booksStore.all().map((b) => b.title)).toEqual(['A KİTAP']);
    expect(booksStore.status()).toMatchObject({ phase: 'ready', fromCache: true });
    expect(hallsStore.all().map((h) => h.name)).toEqual(['Salon']);
    // Sahip girişi: CDN kaynağı kapanır, salon ve raflar yeniden Firestore'dan
    startLibrary('owner');
    await tick();
    expect(Object.keys(cdnPush)).toEqual([]);
    expect(subscribed.sort()).toEqual(['books', 'books_public', 'halls', 'shelves']);
  });

  it('CDN okunamazsa (cihazda kopya yok) ziyaretçi Firebase\'e döner: fiyatsız kopya, salon, raf; books hiç', async () => {
    subscribed.length = 0;
    startLibrary('public');
    await tick();
    expect(subscribed).toEqual([]);
    expect(cdnFail).not.toBeNull();
    cdnFail!(new Error('Katalog alınamadı (502)'));
    await tick();
    expect(Object.keys(cdnPush)).toEqual([]);
    expect(subscribed.sort()).toEqual(['books_public', 'halls', 'shelves']);
    expect(cdnFail).toBeNull(); // bir kez döner, dinleyici bırakılır
    pushPublic({ changes: [{ type: 'added', id: 'p00', data: { items: { a: { title: 'A KİTAP' } } } }], fromCache: false, hasPendingWrites: false });
    expect(booksStore.all().map((b) => b.title)).toEqual(['A KİTAP']);
    // Sahip girişi yine tam veriye geçer
    startLibrary('owner');
    await tick();
    expect(subscribed.filter((c) => c === 'books')).toEqual(['books']);
  });

  it('sahip modunda CDN dinleyicisi kurulmaz', async () => {
    startLibrary('owner');
    await tick();
    expect(cdnFail).toBeNull();
  });

  it('örnek veri kipinin ziyaretçi kaynağı: herkese açık parçaları kitaplara açar, fiyat yok', async () => {
    booksStore.setSource(publicBooksSource);
    booksStore.start();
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
    booksStore.stop();
    booksStore.setSource(null);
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
