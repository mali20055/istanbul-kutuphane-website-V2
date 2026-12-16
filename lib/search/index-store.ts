'use client';
// Uygulama genelinde tek arama indeksi: kitap deposundaki değişikliklerle artımlı güncellenir (SEARCH.md §3).
import { useSyncExternalStore } from 'react';
import { booksStore, shelvesStore } from '@/lib/books/store';
import { SearchEngine } from './engine';

const engine = new SearchEngine((b) => shelvesStore.get(b.location)?.code ?? '');
let version = 0;
const listeners = new Set<() => void>();
const bump = () => {
  version++;
  for (const l of listeners) l();
  scheduleDescriptions();
};

// Açıklama dizinini tarayıcı boştayken küçük parçalarla kur (ana iş parçacığını kilitlemez).
let descScheduled = false;
function scheduleDescriptions() {
  if (descScheduled || engine.pendingDescriptions === 0 || typeof window === 'undefined') return;
  descScheduled = true;
  const step = (budget: number) => {
    const left = engine.buildDescriptions(budget);
    if (left > 0) schedule();
    else descScheduled = false;
  };
  const schedule = () =>
    'requestIdleCallback' in window
      ? window.requestIdleCallback((d) => step(Math.max(4, d.timeRemaining() - 1)), { timeout: 1000 })
      : setTimeout(() => step(8), 16);
  schedule();
}

// Bu modül kitaplar yüklendikten SONRA da açılabilir (ör. giriş → ana sayfa → Kâtip). Değişiklik olayları
// geri oynatılmadığı için o ana kadar yüklenmiş kitaplarla bir kez doldur; yoksa indeks boş kalır.
{
  const existing = [...booksStore.map().values()];
  if (existing.length) {
    engine.addAll(existing);
    scheduleDescriptions();
  }
}

booksStore.onChanges((changes, map) => {
  if (engine.size === 0 && changes.every((c) => c.type === 'added')) {
    engine.addAll(changes.map((c) => map.get(c.id)!).filter(Boolean));
  } else {
    for (const c of changes) {
      if (c.type === 'removed') engine.remove(c.id);
      else {
        const b = map.get(c.id);
        if (b) engine.upsert(b);
      }
    }
  }
  bump();
});
shelvesStore.onChanges(() => {
  // Çoğu raf değişimi (sayımda bekleyen okutma, not) kodu değiştirmez: o zaman arama sonuçları da değişmez
  if (engine.reindexShelves() > 0) bump();
});

export function getEngine() {
  return engine;
}

/** Dizin, kitap deposundan eksik kaldıysa (olay kaçırıldıysa) yeniden kurar. Kâtip aday aramadan önce çağırır. */
export function ensureIndexed() {
  const map = booksStore.map();
  if (engine.size === map.size) return false;
  for (const id of engine.ids()) if (!map.has(id)) engine.remove(id);
  for (const b of map.values()) engine.upsert(b);
  bump();
  return true;
}

/** İndeks değiştikçe artan sürüm (useMemo bağımlılığı için). */
export function useIndexVersion() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => version,
    () => 0,
  );
}
