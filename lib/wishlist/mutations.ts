'use client';
// Aranan kitap yazmaları. Kitap değildir: silmek çöp kutusuna taşımaz, "Geri al" ham kopyayı geri yazar.
import { getBackend } from '@/lib/backend';
import { SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { wishStore } from './store';
import { cleanWish, type WishInput } from './schema';

const fields = (w: WishInput) => {
  const c = cleanWish(w);
  if (!c.title) throw new Error('Kitabın adı gerekli');
  return { title: c.title, author: c.author, publisher: c.publisher, year: c.year, isbn: c.isbn, note: c.note };
};

export async function addWish(input: WishInput) {
  const backend = await getBackend();
  const id = backend.newId('wishlist');
  const res = await backend.commit([{ kind: 'set', col: 'wishlist', id, data: { ...fields(input), createdAt: SERVER_TIME, updatedAt: SERVER_TIME }, merge: true }]);
  return { id, ...res };
}

export async function updateWish(id: string, input: WishInput) {
  const backend = await getBackend();
  return backend.commit([{ kind: 'set', col: 'wishlist', id, data: { ...fields(input), updatedAt: SERVER_TIME }, merge: true }]);
}

/** Siler; geri almak için ham kopyayı döndürür. */
export async function removeWish(id: string) {
  const raw = wishStore.raw(id);
  const backend = await getBackend();
  const res = await backend.commit([wishDeleteOp(id)]);
  return { raw: raw ? { ...raw } : null, ...res };
}

export async function restoreWish(id: string, raw: Record<string, unknown>) {
  const backend = await getBackend();
  return backend.commit([{ kind: 'set', col: 'wishlist', id, data: { ...raw, updatedAt: SERVER_TIME }, merge: false }]);
}

/** "Aldım": kitap eklenirken aynı yazmada listeden düşürmek için. */
export const wishDeleteOp = (id: string): WriteOp => ({ kind: 'delete', col: 'wishlist', id });
