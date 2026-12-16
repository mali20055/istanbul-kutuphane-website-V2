'use client';
// Panelden tam yedek (Ö7): kitaplar, çöp kutusu, salonlar, raflar ve aranan listesi ham haliyle tek JSON'a.
// Açık olmayan koleksiyonlar (çöp kutusu, aranan) yedek süresince dinlenir, sonra bırakılır.
import { booksStore, hallsStore, shelvesStore, trashStore } from '@/lib/books/store';
import { wishStore } from '@/lib/wishlist/store';
import type { CollectionStore } from '@/lib/store/collection';
import { BACKUP_COLLECTIONS, BACKUP_NOTES, serializeDocs, type BackupCollection, type BackupFile } from './serialize';

type Readable = Pick<CollectionStore<unknown>, 'retain' | 'status' | 'subscribeStatus' | 'rawEntries'>;

const STORES: Record<BackupCollection, Readable> = {
  books: booksStore,
  books_trash: trashStore,
  halls: hallsStore,
  shelves: shelvesStore,
  wishlist: wishStore,
};

/** Sunucudan doğrulanmış görüntüyü bekler; gelmezse süre sonunda eldekiyle döner. */
function settle(store: Readable, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      const s = store.status();
      return s.phase === 'error' || (s.phase === 'ready' && !s.fromCache);
    };
    if (done()) return resolve();
    const timer = setTimeout(finish, timeoutMs);
    const unsub = store.subscribeStatus(() => {
      if (done()) finish();
    });
    function finish() {
      clearTimeout(timer);
      unsub();
      resolve();
    }
  });
}

const LAST_KEY = 'yedek:son';

export type LastBackup = { at: string; totalDocs: number; books: number };

export function readLastBackup(): LastBackup | null {
  try {
    const v = JSON.parse(localStorage.getItem(LAST_KEY) ?? 'null') as LastBackup | null;
    return v && typeof v.at === 'string' ? v : null;
  } catch {
    return null;
  }
}

export function writeLastBackup(v: LastBackup) {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(v));
    window.dispatchEvent(new Event('yedek:son'));
  } catch {
    // depolama kapalı: hatırlatma bu cihazda çalışmaz, yedek yine indirildi
  }
}

export async function collectBackup(timeoutMs = 10_000): Promise<BackupFile> {
  const releases = BACKUP_COLLECTIONS.map((c) => STORES[c].retain());
  try {
    await Promise.all(BACKUP_COLLECTIONS.map((c) => settle(STORES[c], timeoutMs)));
    const file: BackupFile = {
      generatedAt: new Date().toISOString(),
      source: 'panel',
      format: 1,
      collections: [],
      totalDocs: 0,
      counts: {},
      missing: {},
      fromCache: [],
      notes: BACKUP_NOTES,
      data: {},
    };
    for (const c of BACKUP_COLLECTIONS) {
      const store = STORES[c];
      const st = store.status();
      if (st.phase !== 'ready') {
        file.missing[c] = st.errorCode ?? st.error ?? 'okunamadı (süre doldu)';
        continue;
      }
      const entries = store.rawEntries();
      file.data[c] = serializeDocs(entries);
      file.counts[c] = entries.length;
      file.totalDocs += entries.length;
      file.collections.push(c);
      if (st.fromCache) file.fromCache.push(c);
    }
    if (!file.counts.books) throw new Error('Kitaplar okunamadı; yedek alınmadı.');
    return file;
  } finally {
    for (const r of releases) r();
  }
}
