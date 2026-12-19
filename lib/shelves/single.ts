// Tek salon (K-58): kitaplıkta tek bir mekân var, o da 3D planı çizilen kütüphane. Arayüz salon sormaz, salon adı
// göstermez; raflar tek liste. Veride birden çok salon belgesi kalmışsa (eski kurulum) hiçbiri silinmez: raflar
// salon sırasıyla tek listede gösterilir, plan "asıl salonun" (planı olan, yoksa ilk) planıdır.
// Saf; testli (tests/unit/single-hall.test.ts).
import type { Hall, Shelf } from './schema';

/** Asıl salon: planı olan ilk salon, yoksa sıradaki ilk salon, hiç yoksa `null`. */
export function mainHall(halls: readonly Hall[]): Hall | null {
  return halls.find((h) => !!h.plan) ?? halls[0] ?? null;
}

/**
 * Bütün raflar tek listede: önce asıl salonun rafları, sonra öteki salonlarınki (salon sırasıyla), en sonda salonu
 * silinmiş raflar; her grubun içinde rafın kendi sırası korunur (`shelves` zaten sıralı gelir).
 */
export function flatShelves(halls: readonly Hall[], shelves: readonly Shelf[]): Shelf[] {
  const main = mainHall(halls);
  const rank = new Map<string, number>();
  if (main) rank.set(main.id, 0);
  for (const h of halls) if (!rank.has(h.id)) rank.set(h.id, rank.size);
  const r = (s: Shelf) => rank.get(s.hallId) ?? rank.size;
  return shelves
    .map((s, i) => ({ s, i }))
    .sort((a, b) => r(a.s) - r(b.s) || a.i - b.i)
    .map((x) => x.s);
}
