// Vurgulama (SEARCH.md §8): katlanmış metindeki kelime-başı eşleşmeleri orijinal metne geri eşler.
import { foldChar } from './fold';

export type Segment = { text: string; match: boolean };

export function highlight(original: string, terms: string[]): Segment[] {
  if (!original || !terms.length) return [{ text: original, match: false }];
  // Katlanmış metin + her katlanmış karakterin orijinal konumu
  let folded = '';
  const map: number[] = [];
  const chars = Array.from(original);
  let offset = 0;
  const starts: number[] = [];
  for (const ch of chars) {
    starts.push(offset);
    const f = foldChar(ch);
    for (const fc of Array.from(f)) {
      folded += fc;
      map.push(starts.length - 1);
    }
    offset += ch.length;
  }
  const marked = new Array<boolean>(chars.length).fill(false);
  const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
  const uniq = [...new Set(terms.filter(Boolean))].sort((a, b) => b.length - a.length);
  for (let i = 0; i < folded.length; i++) {
    if (isWord(folded[i - 1]) || !isWord(folded[i])) continue;
    for (const t of uniq) {
      if (folded.startsWith(t, i)) {
        for (let k = i; k < i + t.length; k++) marked[map[k]] = true;
        break;
      }
    }
  }
  const out: Segment[] = [];
  for (let i = 0; i < chars.length; i++) {
    const last = out[out.length - 1];
    if (last && last.match === marked[i]) last.text += chars[i];
    else out.push({ text: chars[i], match: marked[i] });
  }
  return out;
}
