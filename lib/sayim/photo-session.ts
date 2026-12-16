'use client';
// Fotoğrafla sayım oturumu: çekilen künye fotoğrafları, okuma sonuçları ve kararlar bu cihazda (IndexedDB) durur.
// Sayfa yenilense, telefon kilitlense ya da sinyal gitse de kaybolmaz. Fotoğraflar sunucuda saklanmaz; burada da
// kullanıcı "Bitir" deyince silinir. Ayrı veritabanı: kapak kuyruğunun ('kitaplik') sürümüne dokunulmaz.
import { openDB, type IDBPDatabase } from 'idb';
import type { KunyeRead } from '@/lib/kunye/read';
import type { Placement } from './mutations';

export type PhotoStatus = 'bekliyor' | 'okunuyor' | 'okundu' | 'hata';
/** Kullanıcının kararı: kitabı elle seçti / bu fotoğrafı atla / kitap formdan yeni eklendi (rafa da kondu). */
export type PhotoChoice = { kind: 'kitap'; id: string } | { kind: 'atla' } | { kind: 'eklendi'; id: string };

export type PhotoItem = {
  id: string;
  shelf: string;
  /** Raftaki sıra: çekim anında verilir, sonradan değişmez (silinen fotoğraf boşluk bırakır, çakışma olmaz). */
  pos: number;
  at: number;
  /** Gönderilecek görüntüler (aynı kitap, en çok 3: künye + iç kapak gibi). */
  shots: Blob[];
  thumb: Blob;
  status: PhotoStatus;
  read: KunyeRead | null;
  error: string | null;
  tries: number;
  /** Yeniden deneme zamanı (bekliyor iken). */
  nextAt: number;
  choice: PhotoChoice | null;
  /** Künyede birden çok ISBN varsa kullanıcının seçtiği. */
  isbnPick: string | null;
  /** Kaydedildiyse yazılan kitap. */
  savedBook: string | null;
  /** Son başarılı okumanın süresi (ms); denemede gösterilir. */
  readMs?: number;
  /** Kitabın barkodundan okunan ISBN (K-55): künyedeki ISBN'i doğrular, farklıysa esas alınır. */
  barcode?: string | null;
};

const DB = 'kitaplik-sayim';
let dbp: Promise<IDBPDatabase> | null = null;
function db() {
  dbp ??= openDB(DB, 1, {
    upgrade(d) {
      const s = d.createObjectStore('photos', { keyPath: 'id' });
      s.createIndex('shelf', 'shelf');
    },
  }).catch((e: unknown) => {
    dbp = null;
    throw e;
  });
  return dbp;
}

export async function listPhotos(shelf: string): Promise<PhotoItem[]> {
  const all = (await (await db()).getAllFromIndex('photos', 'shelf', shelf)) as PhotoItem[];
  return all.sort((a, b) => a.pos - b.pos || a.at - b.at);
}

export async function getPhoto(id: string): Promise<PhotoItem | undefined> {
  return (await (await db()).get('photos', id)) as PhotoItem | undefined;
}

export async function putPhoto(item: PhotoItem) {
  await (await db()).put('photos', item);
}

export async function deletePhoto(id: string) {
  await (await db()).delete('photos', id);
}

export async function clearShelf(shelf: string) {
  const d = await db();
  const tx = d.transaction('photos', 'readwrite');
  for (const key of await tx.store.index('shelf').getAllKeys(shelf)) await tx.store.delete(key);
  await tx.done;
}

/** Hangi raflarda bitmemiş fotoğraf oturumu var (raf seçiminde "devam et" için). */
export async function shelvesWithPhotos(): Promise<Map<string, number>> {
  const m = new Map<string, number>();
  try {
    const d = await db();
    let cur = await d.transaction('photos').store.index('shelf').openKeyCursor();
    while (cur) {
      const k = String(cur.key);
      m.set(k, (m.get(k) ?? 0) + 1);
      cur = await cur.continue();
    }
  } catch {
    // IndexedDB yok (gizli pencere vb.)
  }
  return m;
}

// Son toplu kaydın geri alma kaydı (raf başına). Yalnız rafa/ISBN'e dair küçük alanlar: localStorage yeter.
const lastKey = (shelf: string) => `sayim:foto:son:${shelf}`;
export type LastSave = { at: number; placements: Placement[]; items: string[] };

export function makeLastSave(placements: Placement[], items: string[]): LastSave {
  return { at: Date.now(), placements, items };
}

export function loadLastSave(shelf: string): LastSave | null {
  try {
    const raw = localStorage.getItem(lastKey(shelf));
    return raw ? (JSON.parse(raw) as LastSave) : null;
  } catch {
    return null;
  }
}

export function storeLastSave(shelf: string, v: LastSave | null) {
  try {
    if (v) localStorage.setItem(lastKey(shelf), JSON.stringify(v));
    else localStorage.removeItem(lastKey(shelf));
  } catch {
    // kota: önemli değil
  }
}

export const newPhotoId = () => `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
