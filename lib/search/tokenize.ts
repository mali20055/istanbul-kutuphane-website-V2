// Belirteçleme (SEARCH.md §4.2): yapışık noktalama, kesme/tire, Roma rakamları.
import { fold } from './fold';

const ROMAN: Record<string, number> = {
  ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15,
  xvi: 16, xvii: 17, xviii: 18, xix: 19, xx: 20, xxi: 21,
};

export function words(text: string): string[] {
  return fold(text).split(/[^\p{L}\p{N}'’-]+/u).filter(Boolean);
}

export function tokenize(text: string): string[] {
  const out: string[] = [];
  for (const w of words(text)) {
    const parts = w.split(/['’-]+/).filter(Boolean);
    out.push(...parts);
    if (parts.length > 1) out.push(parts.join(''));
  }
  const extra: string[] = [];
  for (const t of out) if (ROMAN[t]) extra.push(String(ROMAN[t]));
  return [...out, ...extra];
}
