// Sırt kalınlığı tahmini (K-30): 3B plan, raf doluluğu ve istatistik aynı hesabı kullanır.
import type { Book } from '@/lib/books/schema';

/** Sayfa başına kâğıt kalınlığı (cm) ve kapak payı. 80 g kâğıtta ~0,1 mm/yaprak, 2 sayfa = 1 yaprak. */
export const CM_PER_PAGE = 0.0062;
export const COVER_CM = 0.5;

/** Sırt kalınlığı (cm): sayfa sayısından; bilinmiyorsa kimlikten sabit bir tahmin (1,8–3,2 cm). */
export function spineWidth(b: Pick<Book, 'id' | 'pages'>): number {
  if (b.pages && b.pages > 0) return Math.min(7, Math.max(0.8, COVER_CM + b.pages * CM_PER_PAGE));
  let h = 0;
  for (const c of b.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 1.8 + (h % 15) / 10;
}
