// ISBN ve raf girişinin oturum listesi (K-56, K-58). Bu cihazda (localStorage) durur, sunucuya gitmez:
// sekme kapansa da kitap seçilmeden kalan okutmalara sonra dönülebilir, yazılanlar geri alınabilir.
// Raflı okutmada (K-58) satır rafını ve sırasını taşır: kitap sonra seçilse de okutulduğu rafa, okutulduğu sıraya
// konur. Saf yardımcılar; testli (tests/unit/isbn-entry.test.ts).
import { hasUsefulRead, normalizeRead, type KunyeRead } from '@/lib/kunye/read';
import type { Placement } from '@/lib/sayim/mutations';
import type { IsbnPrev } from './mutations';

/**
 * `acik`: okutuldu, kitap seçilmedi (ISBN katalogda kayıtlıysa ekranda "zaten kayıtlı" görünür).
 * `yazildi`: ISBN `bookId` kaydına yazıldı (raflı satırda: kitap rafa kondu, gerekiyorsa ISBN de yazıldı).
 * `geri`: yazma geri alındı. `hata`: yazma reddedildi.
 */
export type EntryStatus = 'acik' | 'yazildi' | 'geri' | 'hata';

export type Entry = {
  id: string;
  /** 13 haneli kanonik ISBN; barkodsuz kitabın raflı satırında boş (`''`). */
  isbn: string;
  at: number;
  status: EntryStatus;
  bookId?: string;
  prev?: IsbnPrev;
  /** Kayıttaki başka bir ISBN'in yerine yazıldı. */
  replaced?: boolean;
  /** Yazma cihazda kuyrukta: sunucu onayı gelmedi, bağlantı gelince gönderilecek. */
  queued?: boolean;
  /** Yazma sürüyor (saklanmaz). */
  saving?: boolean;
  /** Bu kitabın künyesinde okunan (K-57): kitap künyedeki adla eşleştirilir; "Kitaplıkta yok" formu bununla dolar. */
  kunye?: KunyeRead;
  /** ISBN künyeden okundu, barkod okutulmadı (barkod okutulup aynı çıkınca kalkar). */
  fromKunye?: boolean;
  /** Raflı okutma (K-58): kitap bu rafa (raf kimliği) ve bu sıraya konur. Yoksa satır rafsızdır: yalnız ISBN yazılır. */
  shelfId?: string;
  pos?: number;
  /** Rafa koymanın geri alma kaydı (ISBN, raf ve sıranın önceki hâli). Raflı yazılmış satırda `prev` yerine bu var. */
  placement?: Placement;
  /** Kitap başka bir raftan alındı: o rafın kodu. */
  from?: string;
};

export const LOG_KEY = 'isbn-giris:v1';
export const MAX_ENTRIES = 300;

const STATUSES: readonly EntryStatus[] = ['acik', 'yazildi', 'geri', 'hata'];

/** Saklanan listeyi okur; bozuk kayıtlar atlanır, yarım kalmış yazma "kaydediliyor"da takılı kalmaz. */
export function parseLog(raw: string | null): Entry[] {
  if (!raw) return [];
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(v)) return [];
  const out: Entry[] = [];
  for (const x of v) {
    const o = (x ?? {}) as Record<string, unknown>;
    const shelfId = typeof o.shelfId === 'string' && o.shelfId ? o.shelfId : undefined;
    // Barkodsuz satır (ISBN boş) yalnız raflı olabilir
    if (typeof o.id !== 'string' || typeof o.isbn !== 'string' || !(/^\d{13}$/.test(o.isbn) || (o.isbn === '' && shelfId))) continue;
    const status = STATUSES.includes(o.status as EntryStatus) ? (o.status as EntryStatus) : 'acik';
    const e: Entry = { id: o.id, isbn: o.isbn, at: typeof o.at === 'number' ? o.at : 0, status };
    if (typeof o.bookId === 'string') e.bookId = o.bookId;
    const p = o.prev as IsbnPrev | undefined;
    if (p && typeof p === 'object' && typeof p.absent === 'boolean') e.prev = p;
    if (o.replaced === true) e.replaced = true;
    if (o.queued === true) e.queued = true;
    if (o.kunye && typeof o.kunye === 'object') {
      const r = normalizeRead(o.kunye);
      if (hasUsefulRead(r)) e.kunye = r;
    }
    if (o.fromKunye === true) e.fromKunye = true;
    if (shelfId) {
      e.shelfId = shelfId;
      if (typeof o.pos === 'number' && Number.isFinite(o.pos) && o.pos > 0) e.pos = o.pos;
      if (isPlacement(o.placement)) e.placement = o.placement;
      if (typeof o.from === 'string' && o.from) e.from = o.from;
    }
    // Yazılmış ama kitabı ya da önceki değeri bilinmeyen kayıt geri alınamaz: açık sayılır
    const undoable = !!e.bookId && (e.shelfId ? !!e.placement : !!e.prev);
    if ((e.status === 'yazildi' || e.status === 'geri') && !undoable) e.status = 'acik';
    // Barkodsuz satır yalnız rafa konmuş (ya da geri alınmış) kitap için anlamlı
    if (e.isbn === '' && e.status !== 'yazildi' && e.status !== 'geri') continue;
    out.push(e);
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
}

function isPlacement(v: unknown): v is Placement {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  const prev = p.prev as Record<string, unknown> | undefined;
  return (
    typeof p.bookId === 'string' &&
    typeof p.shelfId === 'string' &&
    typeof p.pos === 'number' &&
    (p.isbn === null || typeof p.isbn === 'string') &&
    !!prev &&
    typeof prev === 'object' &&
    Array.isArray(prev.absent)
  );
}

export function serializeLog(list: Entry[]): string {
  return JSON.stringify(list.slice(0, MAX_ENTRIES).map(({ saving: _s, ...e }) => e));
}

/**
 * Okutulan ISBN listeye. Aynı ISBN'in en son satırı yazılmışsa o başa alınır (aynı kitap yeniden okutuldu;
 * başka nüshaya yazmak oradan yeni satır açar). Kitap seçilmemiş (açık, geri alınmış, hatalı) satırı varsa o başa
 * alınır ve yeniden açılır. Yoksa yeni satır.
 */
export function touch(list: Entry[], isbn: string, now: number, newId: () => string): { list: Entry[]; id: string } {
  const latest = list.find((e) => e.isbn === isbn);
  if (latest?.status === 'yazildi') return { list: [{ ...latest, at: now }, ...list.filter((e) => e.id !== latest.id)], id: latest.id };
  const open = list.find((e) => e.isbn === isbn && e.status !== 'yazildi');
  if (open) {
    // Rafsız okutuldu: satırın eski rafı ve sırası bırakılır
    const moved = reopen(open, now);
    delete moved.shelfId;
    delete moved.pos;
    return { list: [moved, ...list.filter((e) => e.id !== open.id)], id: open.id };
  }
  const e: Entry = { id: newId(), isbn, at: now, status: 'acik' };
  return { list: [e, ...list].slice(0, MAX_ENTRIES), id: e.id };
}

function reopen(e: Entry, now: number): Entry {
  const moved: Entry = { ...e, at: now, status: 'acik', saving: false, queued: false };
  delete moved.bookId;
  delete moved.prev;
  delete moved.replaced;
  delete moved.placement;
  delete moved.from;
  return moved;
}

/**
 * Raflı okutma (K-58): ISBN listeye, bu rafın satırı olarak. Aynı ISBN'in en son satırı bu rafa konmuşsa o başa
 * alınır (aynı kitap yeniden okutuldu). Kitap seçilmemiş satırı varsa o başa alınır, yeniden açılır ve bu rafa
 * bağlanır: sırası aynı raftaysa korunur, değilse `takePos` ile yeni sıra alır. Yoksa yeni satır (yeni sıra).
 * Başka rafa konmuş satır yeniden kullanılmaz: her yerleştirme kendi geri alma kaydıyla ayrı satırdır.
 */
export function touchShelf(list: Entry[], isbn: string, now: number, newId: () => string, shelfId: string, takePos: () => number): { list: Entry[]; id: string } {
  const latest = list.find((e) => e.isbn === isbn);
  if (latest?.status === 'yazildi' && latest.shelfId === shelfId) return { list: [{ ...latest, at: now }, ...list.filter((e) => e.id !== latest.id)], id: latest.id };
  const open = list.find((e) => e.isbn === isbn && e.status !== 'yazildi');
  if (open) {
    const moved = reopen(open, now);
    if (open.shelfId !== shelfId || open.pos == null) {
      moved.shelfId = shelfId;
      moved.pos = takePos();
    }
    return { list: [moved, ...list.filter((e) => e.id !== open.id)], id: open.id };
  }
  const e: Entry = { id: newId(), isbn, at: now, status: 'acik', shelfId, pos: takePos() };
  return { list: [e, ...list].slice(0, MAX_ENTRIES), id: e.id };
}

/**
 * Bu rafta sıradaki numara: kayıtlardaki en büyük sıradan (`base`, raftaki kitaplar ve bekleyenler + 1) ve bu
 * cihazdaki satırların bu raf için ayırdığı sıralardan büyük. Kitap seçilmeden geçilen okutma sırasını korur;
 * geri alınan satırın sırası da ayrılı kalır (doğru kitap seçilince aynı yere konur). Arada boşluk kalması zararsız:
 * sıra yalnız soldan sağa dizmek için.
 */
export function nextShelfPos(list: readonly Entry[], shelfId: string, base: number): number {
  let next = base;
  for (const e of list) if (e.shelfId === shelfId && e.pos != null && e.pos + 1 > next) next = Math.floor(e.pos) + 1;
  return next;
}

/** Kitap seçilmeden kalan okutmalar (ISBN'i katalogda kayıtlı olanlar hariç: onlar için yapılacak bir şey yok). */
export function openEntries(list: Entry[], registered: (isbn: string) => boolean): Entry[] {
  return list.filter((e) => e.isbn && e.status !== 'yazildi' && !registered(e.isbn));
}

/** Kitap formu için: listedeki bir okutmanın künye okuması (yoksa null). */
export function kunyeFromLog(raw: string | null, id: string): KunyeRead | null {
  return parseLog(raw).find((e) => e.id === id)?.kunye ?? null;
}
