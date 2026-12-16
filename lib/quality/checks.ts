// Veri kalitesi denetimleri (Ö6). Her denetim bir katalog süzgecidir (`?akilli=`): panel sayıyı gösterir,
// bağlantı katalogu o kitaplarla açar; düzeltme oradan (kitap sayfası, toplu işlem) yapılır.
// Saf; testlenir (tests/unit/quality.test.ts).
import type { Book } from '@/lib/books/schema';
import { checkIsbn } from '@/lib/isbn';

export type QualityCtx = { shelfIds: Set<string>; now: number };

export type QualityCheck = {
  key: string;
  /** Katalog çipindeki kısa ad. */
  label: string;
  /** Panelde: neden önemli, nasıl düzeltilir. */
  why: string;
  /** Şüpheli (yanlış olabilir) ya da eksik (boş). */
  kind: 'supheli' | 'eksik';
  test: (b: Book, ctx: QualityCtx) => boolean;
};

/** Matbaadan önceki yıl basılı kitap olamaz; gelecekteki yıl yazım hatasıdır (2055, 5026 gibi). */
export const MIN_YEAR = 1450;

const yearOf = (now: number) => new Date(now).getFullYear();

export const QUALITY_CHECKS = [
  {
    key: 'yil-supheli',
    label: 'Yılı şüpheli',
    why: 'Gelecekte ya da matbaadan önce bir yıl yazılmış; çoğu zaman bir rakam kaymıştır (2055 yerine 2005 gibi).',
    kind: 'supheli',
    test: (b, ctx) => b.year != null && (b.year < MIN_YEAR || b.year > yearOf(ctx.now)),
  },
  {
    key: 'isbn-hatali',
    label: 'ISBN hatalı',
    why: 'ISBN’in son hanesi ya da uzunluğu tutmuyor. Sahaf modunda bu kitap barkoddan tanınmaz.',
    kind: 'supheli',
    test: (b) => !!b.isbn && !checkIsbn(b.isbn).ok,
  },
  {
    key: 'konum-notu',
    label: 'Raf yerine not',
    why: 'Raf alanında bir raf yerine serbest bir not (ör. “2 ADET VAR”) ya da silinmiş bir raf var.',
    kind: 'supheli',
    test: (b, ctx) => !!b.location && !ctx.shelfIds.has(b.location),
  },
  {
    key: 'yil-yok',
    label: 'Yılı yok',
    why: 'Dönem süzgecinde ve istatistikte görünmez.',
    kind: 'eksik',
    test: (b) => b.year == null,
  },
  {
    key: 'yazar-yok',
    label: 'Yazarı yok',
    why: 'Yazar süzgecinde görünmez. Derlemelerde “Kollektif” yazılabilir.',
    kind: 'eksik',
    test: (b) => !b.author,
  },
  {
    key: 'yayinevi-yok',
    label: 'Yayınevi yok',
    why: '“Yayınevi bilgisi yok” yazılı kayıtlar da burada.',
    kind: 'eksik',
    test: (b) => !b.publisher,
  },
  {
    key: 'sayfa-yok',
    label: 'Sayfa sayısı yok',
    why: '3D planda kitabın kalınlığı ve raf uzunluğu hesabı sayfa sayısından çıkar.',
    kind: 'eksik',
    test: (b) => b.pages == null,
  },
  {
    key: 'ebat-yok',
    label: 'Ebadı yok',
    why: 'Ebat boş ya da okunamıyor (doğru biçim: 13,5x21 cm). Ebat süzgecinde ve 3D planda yüksekliği tahmin edilir.',
    kind: 'eksik',
    test: (b) => b.sizeClass == null,
  },
  {
    key: 'aciklama-yok',
    label: 'Açıklaması yok',
    why: 'Kâtip anlamla ararken açıklamadan yararlanır; açıklamasız kitabı yalnız adından bulur.',
    kind: 'eksik',
    test: (b) => !b.description,
  },
  {
    key: 'konu-yok',
    label: 'Konusu yok',
    why: 'Konu süzgecinde ve istatistikte görünmez.',
    kind: 'eksik',
    test: (b) => b.topics.length === 0,
  },
  {
    key: 'fiyat-yok',
    label: 'Fiyatı yok',
    why: 'Alış fiyatı boş ya da 0; koleksiyonun toplam değerine katılmaz.',
    kind: 'eksik',
    test: (b) => b.price == null || b.price === 0,
  },
] as const satisfies readonly QualityCheck[];

export type QualityKey = (typeof QUALITY_CHECKS)[number]['key'];

export const QUALITY_BY_KEY = Object.fromEntries(QUALITY_CHECKS.map((c) => [c.key, c])) as Record<QualityKey, QualityCheck>;

export function qualityMatch(b: Book, key: QualityKey, ctx: QualityCtx): boolean {
  return QUALITY_BY_KEY[key].test(b, ctx);
}

/** Her denetim için kaç kitap takıldı. */
export function qualityCounts(books: readonly Book[], ctx: QualityCtx): Record<QualityKey, number> {
  const out = Object.fromEntries(QUALITY_CHECKS.map((c) => [c.key, 0])) as Record<QualityKey, number>;
  for (const b of books) for (const c of QUALITY_CHECKS) if ((c.test as QualityCheck['test'])(b, ctx)) out[c.key]++;
  return out;
}
