// Kaynaklardan gelen adayları birleştirir (K-29). Aynı baskıyı anlatan kayıtlar tek kartta toplanır,
// eksik alanlar birbirinden tamamlanır. Farklı baskılar (yayınevi ya da yıl farklı) ayrı kalır: seçimi kullanıcı yapar.
import { fold } from '@/lib/search/fold';
import { SOURCE_ORDER, type IsbnCandidate } from './sources';

const titleKey = (s: string) => fold(s).replace(/[^a-z0-9]+/g, '');

function compatible(a: IsbnCandidate, b: IsbnCandidate) {
  const ta = titleKey(a.title);
  const tb = titleKey(b.title);
  if (!ta || !tb || !(ta === tb || ta.startsWith(tb) || tb.startsWith(ta))) return false;
  if (a.year && b.year && a.year !== b.year) return false;
  const pa = titleKey(a.publisher);
  const pb = titleKey(b.publisher);
  if (pa && pb && !(pa.includes(pb) || pb.includes(pa))) return false;
  return true;
}

const empty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && !v.length);

function combine(a: IsbnCandidate, b: IsbnCandidate): IsbnCandidate {
  const out = { ...a, sources: [...new Set([...a.sources, ...b.sources])] };
  for (const k of Object.keys(b) as (keyof IsbnCandidate)[]) {
    if (k === 'sources' || k === 'ref') continue;
    if (empty(out[k]) && !empty(b[k])) (out as Record<string, unknown>)[k] = b[k];
  }
  // Açıklamada uzun olan kazanır (kısa olan çoğu zaman kesilmiş özet).
  if (b.description.length > out.description.length * 1.5) out.description = b.description;
  return out;
}

/** Ne kadar dolu: sıralamada eşitliği bozmak için. */
export function completeness(c: IsbnCandidate) {
  return [c.authors.length, c.publisher, c.year, c.pages, c.size, c.description, c.coverUrl].filter((v) => !empty(v)).length;
}

export function mergeCandidates(list: IsbnCandidate[]): IsbnCandidate[] {
  const rank = (c: IsbnCandidate) => Math.min(...c.sources.map((s) => SOURCE_ORDER.indexOf(s)));
  const sorted = [...list].sort((a, b) => rank(a) - rank(b) || completeness(b) - completeness(a));
  const out: IsbnCandidate[] = [];
  for (const c of sorted) {
    const i = out.findIndex((o) => compatible(o, c));
    if (i >= 0) out[i] = combine(out[i], c);
    else out.push(c);
  }
  // Birden çok kaynağın doğruladığı baskı öne; sonra doluluk.
  return out.sort((a, b) => b.sources.length - a.sources.length || completeness(b) - completeness(a));
}
