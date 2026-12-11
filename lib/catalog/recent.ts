'use client';
// Son 8 arama, cihazda (PRODUCT.md §5.3).
const KEY = 'son-aramalar';

export function getRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function pushRecent(q: string) {
  const t = q.trim();
  if (t.length < 2) return;
  const next = [t, ...getRecent().filter((x) => x.toLocaleLowerCase('tr') !== t.toLocaleLowerCase('tr'))].slice(0, 8);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
