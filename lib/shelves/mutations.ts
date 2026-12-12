'use client';
// Salon ve raf yazmaları (PRODUCT.md §5.7, DATA.md §5). Kitaplar rafa kimlikle bağlıdır: kod değişse de bağ bozulmaz.
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { booksStore, hallsStore, shelvesStore } from '@/lib/books/store';
import type { Hall, Shelf } from './schema';

export type HallInput = Pick<Hall, 'name' | 'floor' | 'description' | 'color'>;
export type ShelfInput = Pick<Shelf, 'code' | 'hallId' | 'label' | 'note'>;

export async function saveHall(id: string | null, input: HallInput) {
  const backend = await getBackend();
  const hid = id ?? backend.newId('halls');
  const order = id ? undefined : hallsStore.all().length;
  await backend.commit([
    { kind: 'set', col: 'halls', id: hid, data: { ...input, ...(order != null && { order }), updatedAt: SERVER_TIME }, merge: true },
  ]);
  return hid;
}

export async function saveShelf(id: string | null, input: ShelfInput) {
  const backend = await getBackend();
  const sid = id ?? backend.newId('shelves');
  const order = id ? undefined : shelvesStore.all().filter((s) => s.hallId === input.hallId).length;
  await backend.commit([
    { kind: 'set', col: 'shelves', id: sid, data: { ...input, ...(order != null && { order }), updatedAt: SERVER_TIME }, merge: true },
  ]);
  return sid;
}

/** Birden çok rafı tek yazmada ekler (ör. A-01 … A-20). Var olan kodlar çağıran tarafta elenir. */
export async function addShelves(hallId: string, codes: string[]) {
  const backend = await getBackend();
  const start = shelvesStore.all().filter((s) => s.hallId === hallId).length;
  await backend.commit(
    codes.map((code, i) => ({
      kind: 'set' as const,
      col: 'shelves' as const,
      id: backend.newId('shelves'),
      data: { code, hallId, label: '', note: '', order: start + i, updatedAt: SERVER_TIME },
      merge: true,
    })),
  );
}

/** Sıralama: verilen kimlik sırasıyla order alanını yazar. */
export async function reorder(col: 'halls' | 'shelves', ids: string[]) {
  const backend = await getBackend();
  await backend.commit(ids.map((id, i) => ({ kind: 'set' as const, col, id, data: { order: i }, merge: true })));
}

/** Rafı siler; üzerindeki kitapların raf bağı boşaltılır (kitaplar silinmez). */
export async function deleteShelf(id: string) {
  const backend = await getBackend();
  const ops: WriteOp[] = booksStore
    .all()
    .filter((b) => b.location === id)
    .map((b) => ({ kind: 'set', col: 'books', id: b.id, data: { location: '', shelfPos: DELETE_FIELD, updatedAt: SERVER_TIME }, merge: true }));
  ops.push({ kind: 'delete', col: 'shelves', id });
  await backend.commit(ops);
}

/** Salonu siler: sadece boşsa (rafı kalmamışsa). */
export async function deleteHall(id: string) {
  if (shelvesStore.all().some((s) => s.hallId === id)) throw new Error('Salonda raf var');
  const backend = await getBackend();
  await backend.commit([{ kind: 'delete', col: 'halls', id }]);
}
