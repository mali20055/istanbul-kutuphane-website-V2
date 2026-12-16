// Sorgu dili (SEARCH.md §5). Hataya dayanıklı: tanımsız önek düz metin, kapanmamış tırnak satır sonuna kadar.
import { fold } from './fold';

export type ExcludeField = 'author' | 'publisher' | 'title' | 'shelf' | 'tag';

export type ParsedQuery = {
  terms: string[]; // serbest metin (ham, katlanmamış)
  phrases: string[];
  author: string[];
  publisher: string[];
  title: string[];
  excludes: string[];
  /** Alanlı dışlama: `-yazar:ortaylı`, `-raf:A1`, `-etiket:imzalı`. */
  excludeBy: { field: ExcludeField; value: string }[];
  shelf: string | null;
  tag: string | null;
  year: { min: number | null; max: number | null } | null;
};

const PREFIX: Record<string, 'author' | 'publisher' | 'title' | 'year' | 'shelf' | 'tag'> = {
  yazar: 'author', y: 'author',
  yayinevi: 'publisher', yay: 'publisher',
  ad: 'title', baslik: 'title',
  yil: 'year',
  raf: 'shelf',
  etiket: 'tag',
};

const YEARISH = /^(1\d|20)\d\d$/;

function parseYear(v: string): ParsedQuery['year'] {
  const s = v.trim().replace(/[–—]/g, '-');
  let m = s.match(/^(\d{3,4})\s*-\s*(\d{3,4})$/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  m = s.match(/^<\s*=?\s*(\d{3,4})$/);
  if (m) return { min: null, max: Number(m[1]) - (s.includes('=') ? 0 : 1) };
  m = s.match(/^>\s*=?\s*(\d{3,4})$/);
  if (m) return { min: Number(m[1]) + (s.includes('=') ? 0 : 1), max: null };
  m = s.match(/^(\d{3,4})$/);
  if (m) return { min: Number(m[1]), max: Number(m[1]) };
  return null;
}

export function parseQuery(input: string): ParsedQuery {
  const q: ParsedQuery = { terms: [], phrases: [], author: [], publisher: [], title: [], excludes: [], excludeBy: [], shelf: null, tag: null, year: null };
  const re = /(-?)(?:([\p{L}]+):)?(?:"([^"]*)"?|(\S+))/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    const neg = m[1] === '-';
    const rawPrefix = m[2];
    const quoted = m[3];
    const bare = m[4];
    const value = (quoted ?? bare ?? '').replace(/\*+$/, '');
    const key = rawPrefix ? PREFIX[fold(rawPrefix)] : undefined;
    if (rawPrefix && !key) {
      // tanımsız önek: düz metin
      q.terms.push(`${rawPrefix}:${value}`.replace(/:/g, ' '));
      continue;
    }
    if (!value.trim()) continue;
    if (neg && !key) {
      q.excludes.push(value);
      continue;
    }
    if (neg) {
      // Alanlı dışlama. Önceden bu değer olumlu süzgeç sanılıyordu: "-yazar:x" tam tersini yapıyordu.
      if (key !== 'year') q.excludeBy.push({ field: key!, value });
      continue;
    }
    // Çıplak yıl aralığı: "1950-1970" (iki uç da yıla benziyorsa) yayın yılı süzgecidir.
    if (!key && quoted === undefined) {
      const r = value.replace(/[–—]/g, '-').match(/^(\d{4})-(\d{4})$/);
      if (r && YEARISH.test(r[1]) && YEARISH.test(r[2])) {
        q.year = parseYear(value);
        continue;
      }
    }
    switch (key) {
      case 'author': q.author.push(value); break;
      case 'publisher': q.publisher.push(value); break;
      case 'title': q.title.push(value); break;
      case 'shelf': q.shelf = value; break;
      case 'tag': q.tag = value; break;
      case 'year': {
        const y = parseYear(value);
        if (y) q.year = y;
        else q.terms.push(value);
        break;
      }
      default:
        if (quoted !== undefined) q.phrases.push(value);
        else q.terms.push(value);
    }
  }
  return q;
}

export function isEmptyQuery(q: ParsedQuery) {
  return (
    !q.terms.length &&
    !q.phrases.length &&
    !q.author.length &&
    !q.publisher.length &&
    !q.title.length &&
    !q.excludes.length &&
    !q.excludeBy.length &&
    !q.shelf &&
    !q.tag
  );
}
