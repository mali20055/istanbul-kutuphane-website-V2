// Toplu raf kodu üretimi: "A", 1–12 → A-01 … A-12. Öneksizse düz numara: 1 … 12.
export const MAX_BULK_SHELVES = 200;

export function shelfCodes(prefix: string, from: number, to: number): string[] {
  const p = prefix.trim().replace(/[-\s]+$/, '').toLocaleUpperCase('tr-TR');
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from) return [];
  if (to - from + 1 > MAX_BULK_SHELVES) return [];
  const width = Math.max(2, String(to).length);
  const out: string[] = [];
  for (let n = from; n <= to; n++) out.push(p ? `${p}-${String(n).padStart(width, '0')}` : String(n));
  return out;
}
