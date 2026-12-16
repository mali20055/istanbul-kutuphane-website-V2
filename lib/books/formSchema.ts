// Kitap formu doğrulaması (ADD_BOOK.md §5): zod + react-hook-form. Mesajlar Türkçe, insan diliyle.
import { z } from 'zod';

// Özel mesajı olmayan kurallar için zod'un Türkçe yedek mesajları (İngilizce mesaj görünmesin).
z.config(z.locales.tr());
import { parseMoney } from '@/lib/format/number';
import type { Book } from './schema';
import type { BookInput } from './mutations';
import { cleanText } from './schema';
import { DEFAULT_COLLECTION } from './collections';
import { normalizeIsbn } from './mutations-shared';

const intOrEmpty = (min: number, max: number, msg: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max), msg);

const money = z
  .string()
  .trim()
  .refine((v) => v === '' || parseMoney(v) != null, 'Tutarı 1.250,50 biçiminde yaz.');

export const bookFormSchema = z.object({
  isbn: z.string().max(40, 'ISBN çok uzun.'),
  title: z.string().trim().min(1, 'Kitap adını yaz.').max(500, 'Kitap adı en fazla 500 karakter olabilir.'),
  authors: z.array(z.string()),
  publisher: z.string().max(300, 'Yayınevi adı en fazla 300 karakter olabilir.'),
  year: intOrEmpty(1, 9999, 'Yılı dört haneli sayı olarak yaz (ör. 1998).').refine(
    (v) => v === '' || Number(v) <= new Date().getFullYear() + 1,
    'Yayın yılı gelecekte olamaz.',
  ),
  pages: intOrEmpty(1, 10000, 'Sayfa sayısı 1 ile 10.000 arasında olmalı.'),
  size: z.string().max(60, 'Ebat en fazla 60 karakter olabilir.'),
  price: money,
  currentValue: money,
  location: z.string(),
  collection: z.string().min(1, 'Koleksiyon seç.'),
  tags: z.array(z.string()),
  description: z.string().max(20000, 'Açıklama çok uzun.'),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;

export const EMPTY_FORM: BookFormValues = {
  isbn: '',
  title: '',
  authors: [],
  publisher: '',
  year: '',
  pages: '',
  size: '',
  price: '',
  currentValue: '',
  location: '',
  collection: DEFAULT_COLLECTION,
  tags: [],
  description: '',
};

const moneyText = (n: number | null) => (n == null ? '' : new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n));

export function bookToForm(b: Book): BookFormValues {
  return {
    isbn: b.isbn,
    title: b.title,
    authors: b.authors.length ? b.authors : b.author ? [b.author] : [],
    publisher: b.publisher,
    year: b.year ? String(b.year) : '',
    pages: b.pages ? String(b.pages) : '',
    size: b.size,
    price: moneyText(b.price),
    currentValue: moneyText(b.currentValue),
    location: b.location,
    collection: b.collection,
    tags: b.tags,
    description: b.description,
  };
}

/** Form → yazılacak alanlar. `upper`: yeni kitaplarda ad/yazar/yayınevi BÜYÜK HARF (K-09). */
export function formToInput(v: BookFormValues, opts: { upper: boolean; topics: string[]; authorRaw?: string }): BookInput {
  const up = (s: string) => (opts.upper ? s.toLocaleUpperCase('tr-TR') : s);
  const authors = v.authors.map(cleanText).filter(Boolean);
  return {
    isbn: normalizeIsbn(v.isbn),
    title: up(cleanText(v.title)),
    // Yazar listesi değişmediyse özgün yazım (ayraçlarıyla) korunur
    author: opts.authorRaw ?? up(authors.join(', ')),
    publisher: up(cleanText(v.publisher)),
    year: v.year ? Number(v.year) : null,
    pages: v.pages ? Number(v.pages) : null,
    size: cleanText(v.size),
    price: v.price ? parseMoney(v.price) : null,
    currentValue: v.currentValue ? parseMoney(v.currentValue) : null,
    description: v.description.trim(),
    location: v.location,
    tags: [...new Set(v.tags.map(cleanText).filter(Boolean))],
    topics: opts.topics,
    collection: v.collection || DEFAULT_COLLECTION,
  };
}
