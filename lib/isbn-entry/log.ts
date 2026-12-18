// Rafsız ISBN girişinin oturum listesi (K-56). Bu cihazda (localStorage) durur, sunucuya gitmez:
// sekme kapansa da kitap seçilmeden kalan okutmalara sonra dönülebilir, yazılanlar geri alınabilir.
// Saf yardımcılar; testli (tests/unit/isbn-entry.test.ts).
import { hasUsefulRead, normalizeRead, type KunyeRead } from '@/lib/kunye/read';
import type { IsbnPrev } from './mutations';

/**
 * `acik`: okutuldu, kitap seçilmedi (ISBN katalogda kayıtlıysa ekranda "zaten kayıtlı" görünür).
 * `yazildi`: ISBN `bookId` kaydına yazıldı. `geri`: yazma geri alındı. `hata`: yazma reddedildi.
 */
export type EntryStatus = 'acik' | 'yazildi' | 'geri' | 'hata';

export type Entry = {
  id: string;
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
    if (typeof o.id !== 'string' || typeof o.isbn !== 'string' || !/^\d{13}$/.test(o.isbn)) continue;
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
    // Yazılmış ama kitabı ya da önceki değeri bilinmeyen kayıt geri alınamaz: açık sayılır
    if ((e.status === 'yazildi' || e.status === 'geri') && (!e.bookId || !e.prev)) e.status = 'acik';
    out.push(e);
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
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
    const moved: Entry = { ...open, at: now, status: 'acik', saving: false, queued: false };
    delete moved.bookId;
    delete moved.prev;
    delete moved.replaced;
    return { list: [moved, ...list.filter((e) => e.id !== open.id)], id: open.id };
  }
  const e: Entry = { id: newId(), isbn, at: now, status: 'acik' };
  return { list: [e, ...list].slice(0, MAX_ENTRIES), id: e.id };
}

/** Kitap seçilmeden kalan okutmalar (ISBN'i katalogda kayıtlı olanlar hariç: onlar için yapılacak bir şey yok). */
export function openEntries(list: Entry[], registered: (isbn: string) => boolean): Entry[] {
  return list.filter((e) => e.status !== 'yazildi' && !registered(e.isbn));
}

/** Kitap formu için: listedeki bir okutmanın künye okuması (yoksa null). */
export function kunyeFromLog(raw: string | null, id: string): KunyeRead | null {
  return parseLog(raw).find((e) => e.id === id)?.kunye ?? null;
}
