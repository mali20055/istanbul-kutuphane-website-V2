'use client';
// Aranan kitaplar deposu: yalnız sahipken ve listeyi kullanan bir ekran açıkken dinlenir (Sahaf modu, Bul, /panel/aranan).
import { createCollectionStore } from '@/lib/store/collection';
import { byNewest, toWish, type Wish } from './schema';

export const wishStore = createCollectionStore<Wish>('wishlist', toWish, byNewest);

/** Listeyi açar (sahip değilse dinlemez) ve döndürür. */
export function useWishes(enabled: boolean): Wish[] {
  wishStore.useLive(enabled);
  const list = wishStore.useList();
  return enabled ? list : EMPTY;
}

export const useWishStatus = wishStore.useStatus;

const EMPTY: Wish[] = [];
