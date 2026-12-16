// Belirteçleme (SEARCH.md §4.2): yapışık noktalama, kesme/tire, Roma rakamları.
import { fold } from './fold';

export const ROMAN: Record<string, number> = {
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

/**
 * İfade ve dışlama karşılaştırması için belirteç sırası: Roma rakamının karşılığı sona eklenmez, yerinde
 * Arap rakamına çevrilir. Böylece "II. Abdülhamid" ile "2. Abdülhamid" aynı sırayı verir (H9).
 */
export function phraseTokens(text: string): string[] {
  const out: string[] = [];
  for (const w of words(text)) {
    const parts = w.split(/['’-]+/).filter(Boolean);
    out.push(...parts);
    if (parts.length > 1) out.push(parts.join(''));
  }
  return out.map((t) => (ROMAN[t] ? String(ROMAN[t]) : t));
}

/** Raf kodunu karşılaştırma öbeklerine ayırır: harf ve rakam kümeleri, baştaki sıfırlar atılır.
 * "A-03" → [a, 3], "A1-1" → [a, 1, 1], "a 3" → [a, 3]. */
export function shelfGroups(code: string): string[] {
  return (fold(code).match(/[a-z]+|\d+/g) ?? []).map((g) => (/^\d+$/.test(g) ? String(Number(g)) : g));
}

/** `raf:` süzgeci: sorgu öbekleri kodun başını tutmalı. Son öbek harfse önek olabilir; rakamsa tam olmalı
 * ("raf:A-3" A-03'ü bulur, A-30'u bulmaz). */
export function shelfMatches(code: string, query: string): boolean {
  const c = shelfGroups(code);
  const q = shelfGroups(query);
  if (!q.length || q.length > c.length) return false;
  for (let i = 0; i < q.length; i++) {
    const last = i === q.length - 1;
    if (c[i] === q[i]) continue;
    if (last && /^[a-z]+$/.test(q[i]) && c[i].startsWith(q[i])) continue;
    return false;
  }
  return true;
}

/**
 * Dizin belirteçleri: tokenize + bitişik kelime çiftlerinin birleşik hali ("Sultan Ahmet" → "sultanahmet",
 * "Boğaz İçi" → "bogazici"). Böylece kullanıcı bitişik yazınca ayrı yazılmış adı da bulur.
 */
export function indexTokenize(text: string): string[] {
  const out = tokenize(text);
  const ws = words(text).map((w) => w.replace(/['’-]+/g, ''));
  for (let i = 0; i + 1 < ws.length; i++) {
    const a = ws[i];
    const b = ws[i + 1];
    if (a.length >= 2 && b.length >= 2 && !/\d/.test(a + b)) out.push(a + b);
  }
  return out;
}
