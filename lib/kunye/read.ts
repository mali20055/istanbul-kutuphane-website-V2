// Künye (iç kapak / CIP) okuması: modelin döndürdüğü ham nesneyi doğrular ve temizler (Ö4, fotoğrafla sayım).
// Kural "uydurma yok": okunamayan alan boş kalır. ISBN sağlama hanesi tutmuyorsa ISBN sayılmaz, ayrı listede
// "okunan ama tutmayan" olarak gösterilir. Bu dosya saf: sunucu da istemci de kullanır.
import { checkIsbn, cleanIsbn } from '@/lib/isbn';

export type KunyeRead = {
  /** Fotoğraf bir künye / iç kapak sayfası mı? (değilse diğer alanlar büyük ihtimalle boş) */
  isKunye: boolean;
  title: string | null;
  subtitle: string | null;
  authors: string[];
  translators: string[];
  publisher: string | null;
  place: string | null;
  /** Basım yılı (künyede birden çok yıl varsa bu baskının yılı). */
  year: number | null;
  /** İlk basım yılı yazıyorsa (ör. "1. Basım: 1987"). */
  firstYear: number | null;
  edition: string | null;
  /** Sağlama hanesi tutan ISBN'ler, 13 haneli kanonik biçimde. */
  isbns: string[];
  /** Okunan ama sağlaması tutmayan diziler (yanlış okunmuş olabilir: kayda yazılmaz). */
  badIsbns: string[];
  /** Sayfa sayısı yalnız künyede açıkça yazıyorsa ("320 s.", "xii + 320 sayfa"). */
  pages: number | null;
  /** Cilt / kitap numarası ("2. Cilt", "Cilt II"). */
  volume: number | null;
  /** Dizi adı ve numarası (ör. "Tarih Dizisi: 14"). */
  series: string | null;
  /** Modelin kendi güveni: okunabilirlik. */
  confidence: 'yuksek' | 'orta' | 'dusuk';
};

export const EMPTY_READ: KunyeRead = {
  isKunye: false,
  title: null,
  subtitle: null,
  authors: [],
  translators: [],
  publisher: null,
  place: null,
  year: null,
  firstYear: null,
  edition: null,
  isbns: [],
  badIsbns: [],
  pages: null,
  volume: null,
  series: null,
  confidence: 'dusuk',
};

const THIS_YEAR = new Date().getFullYear();

/** Boşluğu toplar; "yok", "bilinmiyor", "-" gibi boş anlamlı değerleri null yapar. */
function text(v: unknown, max = 300): string | null {
  if (typeof v !== 'string') return null;
  const s = v.replace(/\s+/g, ' ').trim();
  if (!s || /^(-+|—|yok|null|none|n\/a|bilinmiyor|okunamad[ıi]|belirtilmemi[sş])$/i.test(s)) return null;
  return s.slice(0, max);
}

function list(v: unknown, max = 8): string[] {
  const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\s*[;,]\s*|\s+ve\s+/) : [];
  const out: string[] = [];
  for (const x of arr) {
    const s = text(x, 120);
    if (s && !out.some((o) => o.toLocaleLowerCase('tr-TR') === s.toLocaleLowerCase('tr-TR'))) out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

function year(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.match(/\d{4}/)?.[0]) : NaN;
  // Matbaa öncesi ya da gelecek yıl: okuma hatası
  return Number.isInteger(n) && n >= 1450 && n <= THIS_YEAR + 1 ? n : null;
}

function int(v: unknown, min: number, max: number): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.match(/\d+/)?.[0]) : NaN;
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };

/** "2", "II", "2. Cilt", "Cilt II" → 2 */
export function parseVolume(v: unknown): number | null {
  if (typeof v === 'number') return int(v, 1, 200);
  if (typeof v !== 'string') return null;
  const s = v.trim().toLocaleUpperCase('tr-TR');
  const d = s.match(/\d+/)?.[0];
  if (d) return int(d, 1, 200);
  const r = s.match(/\b(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\b/)?.[1];
  return r ? ROMAN[r] : null;
}

/** Modelin ham çıktısını doğrular. Bilinmeyen/yanlış tipli alanlar boş kalır. */
export function normalizeRead(raw: unknown): KunyeRead {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const isbns: string[] = [];
  const bad: string[] = [];
  const isbnRaw = Array.isArray(r.isbns) ? r.isbns : typeof r.isbns === 'string' ? [r.isbns] : [];
  for (const x of isbnRaw) {
    if (typeof x !== 'string') continue;
    const d = cleanIsbn(x);
    if (d.length < 10) continue;
    const c = checkIsbn(d);
    if (c.ok) {
      if (!isbns.includes(c.isbn)) isbns.push(c.isbn);
    } else if (!bad.includes(d)) bad.push(d);
  }
  const conf = r.confidence === 'yuksek' || r.confidence === 'orta' || r.confidence === 'dusuk' ? r.confidence : 'dusuk';
  const title = text(r.title);
  const out: KunyeRead = {
    isKunye: r.isKunye === true,
    title,
    subtitle: text(r.subtitle),
    authors: list(r.authors),
    translators: list(r.translators),
    publisher: text(r.publisher, 160),
    place: text(r.place, 80),
    year: year(r.year),
    firstYear: year(r.firstYear),
    edition: text(r.edition, 60),
    isbns: isbns.slice(0, 4),
    badIsbns: bad.slice(0, 4),
    pages: int(r.pages, 1, 5000),
    volume: parseVolume(r.volume),
    series: text(r.series, 160),
    confidence: conf,
  };
  // Alt başlık adın içinde zaten geçiyorsa tekrar etmesin
  if (out.subtitle && out.title && out.title.toLocaleLowerCase('tr-TR').includes(out.subtitle.toLocaleLowerCase('tr-TR'))) out.subtitle = null;
  // İlk basım yılı bu baskıdan sonra olamaz
  if (out.firstYear && out.year && out.firstYear > out.year) out.firstYear = null;
  return out;
}

/** Okumada işe yarar bir şey var mı? (ad ya da geçerli ISBN) */
export function hasUsefulRead(r: KunyeRead): boolean {
  return !!r.title || r.isbns.length > 0;
}

/** Formdaki ad alanı: ad + (adda geçmiyorsa) alt başlık. */
export function fullTitle(r: KunyeRead): string {
  if (!r.title) return '';
  return r.subtitle ? `${r.title}: ${r.subtitle}` : r.title;
}
