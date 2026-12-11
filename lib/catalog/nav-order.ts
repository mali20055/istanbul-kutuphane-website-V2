'use client';
// Detayda önceki/sonraki için katalogdaki mevcut sıra (PRODUCT.md §5.4).
const KEY = 'katalog-sira';
let order: string[] | null = null;

export function setNavOrder(ids: string[]) {
  order = ids;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
}

export function getNavOrder(): string[] | null {
  if (order) return order;
  try {
    const raw = sessionStorage.getItem(KEY);
    order = raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    order = null;
  }
  return order;
}
