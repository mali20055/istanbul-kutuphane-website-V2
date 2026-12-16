'use client';
// Sunucu onayı bekleyen yazmalar (H4). Firestore yazmayı cihazda kuyruğa alır ve bağlantı gelince gönderir;
// bu modül bu oturumda başlatılan ve henüz onaylanmamış yazmaları sayar. Arayüz "N değişiklik gönderilmeyi
// bekliyor" gösterir; onay sonradan reddedilirse (izin, kota) dinleyicilere haber verir.
import { useSyncExternalStore } from 'react';

let count = 0;
const listeners = new Set<() => void>();
const rejectListeners = new Set<(e: unknown) => void>();

const emit = () => {
  for (const l of listeners) l();
};

/** Bir yazma sözünü izler: çözülene ya da reddedilene kadar "bekleyen" sayılır. */
export function trackWrite(p: Promise<unknown>) {
  count++;
  emit();
  p.then(
    () => {
      count--;
      emit();
    },
    (e: unknown) => {
      count--;
      emit();
      for (const l of rejectListeners) l(e);
    },
  );
}

export const pendingWriteCount = () => count;

export function subscribePending(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Kuyruktaki bir yazma sunucuda reddedilirse çağrılır (zaman aşımından sonra gelen redler dahil). */
export function onWriteRejected(fn: (e: unknown) => void) {
  rejectListeners.add(fn);
  return () => {
    rejectListeners.delete(fn);
  };
}

export function usePendingWriteCount() {
  return useSyncExternalStore(subscribePending, pendingWriteCount, () => 0);
}

/** Sözün en fazla `ms` içinde çözülmesini bekler: zamanında çözülürse true, süre dolarsa false; ret aynen fırlar. */
export function settleWithin(p: Promise<unknown>, ms: number): Promise<boolean> {
  return new Promise<boolean>((resolve, reject) => {
    const t = setTimeout(() => resolve(false), ms);
    p.then(
      () => {
        clearTimeout(t);
        resolve(true);
      },
      (e: unknown) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}
