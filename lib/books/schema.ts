// Firestore `books` belgesi → uygulama içi Book (DATA.md §4).
// toBook ASLA hata fırlatmaz: bozuk/eksik alanı güvenli varsayılana çeker ve `coerced` listesine yazar.
// Firestore alan adları değişmez (K-08). `descriptionEmbedding` okunmaz, sadece varlığı not edilir (A-12).

export type CoverStatus = 'ok' | 'missing' | 'pending';
export type SizeClass = 'cep' | 'orta' | 'buyuk' | 'album';

export type Book = {
  id: string;
  title: string;
  author: string;
  authors: string[];
  publisher: string;
  year: number | null;
  pages: number | null;
  size: string;
  sizeClass: SizeClass | null;
  price: number | null;
  currentValue: number | null;
  description: string;
  isbn: string;
  imageUrl: string;
  thumbUrl: string | null;
  coverColor: string | null;
  coverStatus: CoverStatus;
  /** `collection`: koleksiyon anahtarı (K-28). Alan yoksa 'istanbul'. */
  collection: string;
  /** `categories`: 22 sabit konu (K-15 önerisi, onay bekliyor). Salt okunur. */
  topics: string[];
  /** `tags`: kullanıcının serbest etiketleri (K-15 önerisi; alan henüz canlıda yok). */
  tags: string[];
  /** `location` ham değeri. Raf kimliği mi not mu, Faz 8'de raflarla eşleştirilerek anlaşılır. */
  location: string;
  /** `shelfPos`: raf sayımında rafın içindeki sıra (1'den başlar). Yoksa null. */
  shelfPos: number | null;
  hasEmbedding: boolean;
  createdAt: number | null;
  updatedAt: number | null;
};

export type BookField = Exclude<keyof Book, 'id' | 'authors' | 'sizeClass' | 'coverStatus' | 'hasEmbedding'>;

export type ToBookResult = {
  book: Book;
  /** Zorlanan alanlar: tip uymadı veya bilinen "boş" değer temizlendi. */
  coerced: BookField[];
};

import { normalizeCollection } from './collections';

type Raw = Record<string, unknown>;

const NO_PUBLISHER = new Set(['YAYINEVİ BİLGİSİ YOK']);
const NO_DESCRIPTION = new Set(['AÇIKLAMA YOK']);

/** Baş/son boşluk ve çoklu boşluk temizliği. Görünen metni değiştirmez (BÜYÜK HARF korunur, K-09). */
export function cleanText(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

function str(raw: Raw, key: string, coerced: BookField[], field: BookField): string {
  const v = raw[key];
  if (v == null) return '';
  if (typeof v === 'string') return cleanText(v);
  if (typeof v === 'number' || typeof v === 'boolean') {
    coerced.push(field);
    return String(v);
  }
  coerced.push(field);
  return '';
}

function num(raw: Raw, key: string, coerced: BookField[], field: BookField): number | null {
  const v = raw[key];
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : (coerced.push(field), null);
  if (typeof v === 'string') {
    const n = Number(v.replace(',', '.').trim());
    coerced.push(field);
    return Number.isFinite(n) && v.trim() !== '' ? n : null;
  }
  coerced.push(field);
  return null;
}

/** Timestamp (Firestore/serileştirilmiş), sayı (sn veya ms), ISO metni → ms. */
export function toMillis(v: unknown): number | null {
  if (v == null) return null;
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? (v > 1e12 ? v : v * 1000) : null;
  if (typeof v === 'string') {
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : t;
  }
  if (typeof v === 'object') {
    const o = v as { toMillis?: () => number; seconds?: number; _seconds?: number; __type?: string; value?: string };
    if (typeof o.toMillis === 'function') return o.toMillis();
    if (typeof o.seconds === 'number') return o.seconds * 1000;
    if (typeof o._seconds === 'number') return o._seconds * 1000;
    if (o.__type === 'timestamp' && typeof o.value === 'string') return toMillis(o.value);
  }
  return null;
}

function time(raw: Raw, key: string, coerced: BookField[], field: BookField): number | null {
  const v = raw[key];
  if (v == null) return null;
  const ms = toMillis(v);
  if (ms == null) coerced.push(field);
  return ms;
}

function strArray(raw: Raw, key: string, coerced: BookField[], field: BookField): string[] {
  const v = raw[key];
  if (v == null) return [];
  if (!Array.isArray(v)) {
    coerced.push(field);
    return typeof v === 'string' && v.trim() ? [cleanText(v)] : [];
  }
  const out: string[] = [];
  let bad = false;
  for (const item of v) {
    if (typeof item === 'string' && item.trim()) out.push(cleanText(item));
    else bad = true;
  }
  if (bad) coerced.push(field);
  return [...new Set(out)];
}

/**
 * Yazar metnini kişilere böler. Ayraçlar: ',', ' - ', '&', ' ve '.
 * Kısaltma noktaları ("M. ÂKİF") ve tek kelimelik "KOLLEKTİF" korunur.
 * Faz 5'te lib/format/splitAuthors ile genişletilecek; şimdilik arama ve filtre için yeterli.
 */
/** Yazar ayraçları (virgül, tire, &, "ve"). Ad birleştirme aynı ayraçlarla böler, ayraçları korur. */
export const AUTHOR_SEPARATOR = /\s*,\s*|\s+-\s+|\s*&\s*|\s+(?:ve|VE|Ve)\s+/;

export function splitAuthors(author: string): string[] {
  if (!author) return [];
  return author
    .split(AUTHOR_SEPARATOR)
    .map(cleanText)
    .filter(Boolean);
}

/** "13,5x19,5 cm" → yükseklik (cm) → sınıf. Çözülemezse null. */
export function sizeClassOf(size: string): SizeClass | null {
  const m = size.toLowerCase().replace(/\s/g, '').match(/^(\d+(?:[.,]\d+)?)x(\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const h = Math.max(Number(m[1].replace(',', '.')), Number(m[2].replace(',', '.')));
  if (!Number.isFinite(h) || h <= 0) return null;
  if (h < 18) return 'cep';
  if (h <= 24) return 'orta';
  if (h <= 30) return 'buyuk';
  return 'album';
}

export function toBook(docId: string, data: unknown): ToBookResult {
  const raw: Raw = data && typeof data === 'object' ? (data as Raw) : {};
  const coerced: BookField[] = [];

  const title = str(raw, 'title', coerced, 'title');
  const author = str(raw, 'author', coerced, 'author');
  let publisher = str(raw, 'publisher', coerced, 'publisher');
  if (NO_PUBLISHER.has(publisher.toLocaleUpperCase('tr-TR'))) {
    publisher = '';
    coerced.push('publisher');
  }

  let year = num(raw, 'year', coerced, 'year');
  if (year === 0) {
    year = null;
    coerced.push('year');
  } else if (year != null && !Number.isInteger(year)) {
    year = Math.round(year);
    coerced.push('year');
  }
  // Gelecek yıllar (A-14) bilerek korunur: veri hatası olarak rozetle gösterilecek, sessizce silinmez.

  let pages = num(raw, 'pages', coerced, 'pages');
  if (pages != null && (pages <= 0 || !Number.isInteger(pages))) {
    pages = pages > 0 ? Math.round(pages) : null;
    coerced.push('pages');
  }

  // Açıklamada paragraf satır sonları anlamlı: sadece kırpılır, boşluklar daraltılmaz.
  let description =
    typeof raw.description === 'string' ? raw.description.trim() : str(raw, 'description', coerced, 'description');
  if (NO_DESCRIPTION.has(description.toLocaleUpperCase('tr-TR'))) {
    description = '';
    coerced.push('description');
  }

  const size = str(raw, 'size', coerced, 'size');
  const imageUrl = str(raw, 'imageUrl', coerced, 'imageUrl');
  const thumbUrl = str(raw, 'thumbUrl', coerced, 'thumbUrl') || null;
  const coverColorRaw = str(raw, 'coverColor', coerced, 'coverColor');
  const coverColor = /^#[0-9a-f]{6}$/i.test(coverColorRaw) ? coverColorRaw : null;
  if (coverColorRaw && !coverColor) coerced.push('coverColor');

  const sync = typeof raw.coverSyncStatus === 'string' ? raw.coverSyncStatus : '';
  const coverStatus: CoverStatus = !imageUrl || sync === 'failed' ? 'missing' : sync === 'pending' ? 'pending' : 'ok';

  const idField = typeof raw.id === 'string' ? raw.id : '';

  const book: Book = {
    id: idField || docId,
    title,
    author,
    authors: splitAuthors(author),
    publisher,
    year,
    pages,
    size,
    sizeClass: sizeClassOf(size),
    price: num(raw, 'price', coerced, 'price'),
    currentValue: num(raw, 'current_value', coerced, 'currentValue'),
    description,
    isbn: str(raw, 'isbn', coerced, 'isbn'),
    imageUrl,
    thumbUrl,
    coverColor,
    coverStatus,
    collection: normalizeCollection(raw.collection),
    topics: strArray(raw, 'categories', coerced, 'topics'),
    tags: strArray(raw, 'tags', coerced, 'tags'),
    location: str(raw, 'location', coerced, 'location'),
    shelfPos: num(raw, 'shelfPos', coerced, 'shelfPos'),
    hasEmbedding: raw.descriptionEmbedding != null || raw.hasEmbedding === true,
    createdAt: time(raw, 'createdAt', coerced, 'createdAt'),
    updatedAt: time(raw, 'updatedAt', coerced, 'updatedAt'),
  };
  // Belge kimliği her zaman esas: `id` alanı farklıysa belge kimliği kullanılır.
  if (idField && idField !== docId) {
    book.id = docId;
  }
  return { book, coerced: [...new Set(coerced)] };
}

/** Faz raporu için: hangi alan kaç belgede zorlandı. */
export function coercionReport(results: Iterable<ToBookResult>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const r of results) for (const f of r.coerced) counts[f] = (counts[f] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]));
}
