// İstatistikten kataloğa bağlantılar: seçili koleksiyon kapsamı korunur.
import { catalogHref } from '@/lib/catalog/url-state';
import { DEFAULT_COLLECTION } from '@/lib/books/collections';

export type HrefParams = Omit<Parameters<typeof catalogHref>[0], 'koleksiyon'>;
export type HrefFn = (p: HrefParams) => string;

/** Envanter varsayılan olarak İstanbul koleksiyonunu gösterir; başka kapsamda koleksiyon adresle taşınır. */
export const scopedHref = (scope: string): HrefFn => (p) => catalogHref({ ...p, koleksiyon: scope === DEFAULT_COLLECTION ? undefined : scope });
