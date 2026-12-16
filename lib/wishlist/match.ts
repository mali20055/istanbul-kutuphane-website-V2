// Bul penceresinde aranan listesi: yazılan sorgu bir aranan kitaba uyuyor mu? Saf; testli.
// Her sorgu sözcüğü ad, yazar ya da yayınevindeki bir sözcüğün başı olmalı ("tanpi" → "TANPINAR").
// Sorgunun tamamı ISBN ise ISBN birebir karşılaştırılır.
import { asIsbnQuery } from '@/lib/search/engine';
import { phraseTokens } from '@/lib/search/tokenize';
import { isbnKey } from '@/lib/isbn';
import type { Wish } from './schema';

export function searchWishes(wishes: readonly Wish[], q: string, limit = 3): Wish[] {
  const query = q.trim();
  if (query.length < 2 || !wishes.length) return [];
  const isbnQ = asIsbnQuery(query);
  if (isbnQ) return wishes.filter((w) => w.isbn && isbnQ.includes(isbnKey(w.isbn))).slice(0, limit);
  const terms = phraseTokens(query).filter((t) => t.length >= 2);
  if (!terms.length) return [];
  const out: Wish[] = [];
  for (const w of wishes) {
    const words = phraseTokens(`${w.title} ${w.author} ${w.publisher}`);
    if (terms.every((t) => words.some((x) => x.startsWith(t)))) out.push(w);
    if (out.length >= limit) break;
  }
  return out;
}
