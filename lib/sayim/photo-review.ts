// Fotoğrafla sayımın kontrol listesi: her fotoğrafın durumu, eşleşmesi ve kaydedilecek değerler. Saf (testli).
// Barkod (K-55): kitabın arkasındaki ISBN barkodu künyeden okunan ISBN'i doğrular. Aynıysa (ya da künyede ISBN
// okunamadıysa) barkoddaki esas alınır. Farklıysa hiçbir ISBN kendiliğinden yazılmaz: satır karar bekler, kullanıcı
// barkoddakini ya da künyedekini seçer (barkod yanlışlıkla komşu kitaptan okunmuş olabilir).
import { EMPTY_READ, type KunyeRead } from '@/lib/kunye/read';
import { isbnFor, matchSession, type MatchBook, type MatchIndex, type MatchResult } from './photo-match';
import type { PlaceItem } from './mutations';

/** Kontrol listesi için gereken alanlar (IndexedDB öğesinin alt kümesi). */
export type ReviewItem = {
  id: string;
  pos: number;
  status: 'bekliyor' | 'okunuyor' | 'okundu' | 'hata';
  read: KunyeRead | null;
  choice: { kind: 'kitap'; id: string } | { kind: 'atla' } | { kind: 'eklendi'; id: string } | null;
  isbnPick: string | null;
  savedBook: string | null;
  /** Kitabın barkodundan okunan ISBN (13 hane, 978/979). */
  barcode?: string | null;
};

/** Barkod ISBN mi: yalnız 978/979 ile başlayan, sağlaması tutan EAN-13 (dergi, fiyat, ürün barkodu değil). */
export function barcodeIsbn(raw: string): string | null {
  const d = raw.replace(/\D/g, '');
  if (!/^97[89]\d{10}$/.test(d)) return null;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(d[i]) * (i % 2 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(d[12]) ? d : null;
}

/** Barkod ile künye farklıyken kullanıcının seçtiği ISBN (barkoddaki ya da künyedeki); seçmediyse null. */
function decidedIsbn(it: Pick<ReviewItem, 'read' | 'barcode' | 'isbnPick'>): string | null {
  const p = it.isbnPick;
  return p && (p === it.barcode || it.read?.isbns.includes(p)) ? p : null;
}

/**
 * Eşleştirmede ve kayıtta kullanılacak okuma. Barkod yoksa künyenin kendisi. Barkod künyedekiyle aynıysa ya da künyede
 * ISBN yoksa ISBN olarak yalnız barkod (künye hiç okunamadıysa yalnız barkoddan oluşan bir okuma). Farklıysa
 * kullanıcının seçtiği; seçmediyse ikisi birden (eşleştirme ikisine de bakar, birden çok ISBN olduğu için yazılmaz).
 */
export function effectiveRead(it: Pick<ReviewItem, 'read' | 'barcode' | 'isbnPick'>): KunyeRead | null {
  const { read, barcode } = it;
  if (!barcode) return read;
  const base = read ?? EMPTY_READ;
  if (!base.isbns.length || base.isbns.includes(barcode)) return { ...base, isbns: [barcode] };
  const pick = decidedIsbn(it);
  return { ...base, isbns: pick ? [pick] : [barcode, ...base.isbns] };
}

/** Forma ya da aramaya önceden yazılacak tek ISBN: kullanıcının seçtiği, yoksa tek kalan; belirsizse null. */
export function chosenIsbn(it: Pick<ReviewItem, 'read' | 'barcode' | 'isbnPick'>): string | null {
  const r = effectiveRead(it);
  if (!r) return null;
  if (it.isbnPick && r.isbns.includes(it.isbnPick)) return it.isbnPick;
  return r.isbns.length === 1 ? r.isbns[0] : null;
}

/** Barkodla doğrulamanın sonucu (satırda gösterilir). */
export type BarcodeState =
  /** Künye henüz okunmadı: okununca karşılaştırılır. */
  | { kind: 'bekliyor'; barcode: string }
  /** Barkod künyedeki ISBN'lerden biriyle aynı. */
  | { kind: 'ayni'; barcode: string }
  /** Künyede başka ISBN var. `use`: kullanıcının seçtiği (seçmediyse null: hiçbiri yazılmaz). */
  | { kind: 'farkli'; barcode: string; kunye: string[]; use: string | null }
  /** Künyede geçerli ISBN okunmadı: ISBN barkoddan. */
  | { kind: 'yalniz'; barcode: string };

export function barcodeState(it: Pick<ReviewItem, 'read' | 'barcode' | 'isbnPick' | 'status'>): BarcodeState | null {
  const { barcode, read } = it;
  if (!barcode) return null;
  if (!read) return it.status === 'hata' ? { kind: 'yalniz', barcode } : { kind: 'bekliyor', barcode };
  if (read.isbns.includes(barcode)) return { kind: 'ayni', barcode };
  if (!read.isbns.length) return { kind: 'yalniz', barcode };
  return { kind: 'farkli', barcode, kunye: read.isbns, use: decidedIsbn(it) };
}

export type Row<T extends ReviewItem = ReviewItem> =
  | { kind: 'okunuyor' | 'hata' | 'atla'; item: T }
  | { kind: 'kayitli'; item: T; bookId: string; added: boolean }
  | { kind: 'hazir'; item: T; bookId: string; isbn: string | null; auto: boolean; result: MatchResult | null }
  | { kind: 'aday' | 'yok' | 'okunamadi'; item: T; result: MatchResult };

export type RowKind = Row['kind'];

/** Seçilen kitaba yazılacak ISBN: kitapta ISBN yoksa; barkod, künyede tek ISBN ya da kullanıcının seçtiği (fark varken seçilmediyse yok). */
function isbnToWrite(item: ReviewItem, book: MatchBook | undefined): string | null {
  if (!book || book.isbn) return null;
  const read = effectiveRead(item);
  if (item.isbnPick && read?.isbns.includes(item.isbnPick)) return item.isbnPick;
  return isbnFor(read, book);
}

/** Barkodla okunmuşsa, künye okunamasa da eşleştirilebilir (ISBN katalogda varsa kesin). */
const matchable = (it: ReviewItem) => it.status === 'okundu' || (it.status === 'hata' && !!it.barcode);

export function review<T extends ReviewItem>(items: T[], idx: MatchIndex, shelf: string): Row<T>[] {
  const fixed = new Map<number, string>();
  items.forEach((it, i) => {
    const id = it.savedBook ?? (it.choice && it.choice.kind !== 'atla' ? it.choice.id : null);
    if (id) fixed.set(i, id);
  });
  const reads = items.map((it) => (matchable(it) && it.choice?.kind !== 'atla' ? effectiveRead(it) : null));
  const results = matchSession(reads, idx, shelf, fixed);
  const used = new Set<string>();
  return items.map((item, i): Row<T> => {
    const res = results[i];
    if (item.savedBook) {
      used.add(item.savedBook);
      return { kind: 'kayitli', item, bookId: item.savedBook, added: item.choice?.kind === 'eklendi' };
    }
    if (item.choice?.kind === 'eklendi') {
      used.add(item.choice.id);
      return { kind: 'kayitli', item, bookId: item.choice.id, added: true };
    }
    if (item.choice?.kind === 'atla') return { kind: 'atla', item };
    if (item.status === 'bekliyor' || item.status === 'okunuyor') {
      if (item.choice?.kind === 'kitap') used.add(item.choice.id);
      return item.choice?.kind === 'kitap' ? { kind: 'hazir', item, bookId: item.choice.id, isbn: null, auto: false, result: null } : { kind: 'okunuyor', item };
    }
    if (item.status === 'hata' && item.choice?.kind !== 'kitap' && !item.barcode) return { kind: 'hata', item };

    const pick = item.choice?.kind === 'kitap' ? item.choice.id : res.kind === 'kesin' ? res.candidates[0]?.id : undefined;
    if (pick) {
      // Barkod künyeden farklı ve kullanıcı seçmedi: kendiliğinden eşleşmez (elle seçilen kitap kalır, ISBN yazılmaz)
      const bs = barcodeState(item);
      if (bs?.kind === 'farkli' && !bs.use && item.choice?.kind !== 'kitap')
        return { kind: 'aday', item, result: { ...res, kind: 'aday', notes: [...res.notes.filter((n) => n !== 'cokluIsbn'), 'barkodFarkli'] } };
      // Aynı kitap iki fotoğrafa verilmesin (elle seçimde olabilir): ikincisi karar bekler
      if (used.has(pick)) return { kind: 'aday', item, result: { ...res, kind: 'aday', notes: [...res.notes.filter((n) => n !== 'tekrar'), 'tekrar'] } };
      used.add(pick);
      const book = idx.byId.get(pick)?.b;
      const read = effectiveRead(item);
      const isbn = item.choice?.kind === 'kitap' ? isbnToWrite(item, book) : item.isbnPick && book && !book.isbn && read?.isbns.includes(item.isbnPick) ? item.isbnPick : res.isbn;
      return { kind: 'hazir', item, bookId: pick, isbn, auto: item.choice?.kind !== 'kitap', result: res };
    }
    if (res.kind === 'kesin') return { kind: 'aday', item, result: res };
    return { kind: res.kind, item, result: res };
  });
}

/** Kaydedilecekler: hazır olup henüz yazılmamış satırlar. */
export function toPlace(rows: Row[]): PlaceItem[] {
  return rows.flatMap((r) => (r.kind === 'hazir' ? [{ bookId: r.bookId, pos: r.item.pos, isbn: r.isbn }] : []));
}

export type ReviewCounts = Record<RowKind, number>;
export function countRows(rows: Row[]): ReviewCounts {
  const c: ReviewCounts = { okunuyor: 0, hata: 0, atla: 0, kayitli: 0, hazir: 0, aday: 0, yok: 0, okunamadi: 0 };
  for (const r of rows) c[r.kind]++;
  return c;
}
