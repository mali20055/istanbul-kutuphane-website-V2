// Salon ve raf belgeleri (DATA.md §5). Okuma asla hata fırlatmaz.
import { cleanText, toMillis } from '@/lib/books/schema';

export type Hall = { id: string; name: string; floor: string; description: string; color: string | null; order: number; updatedAt: number | null };
export type Shelf = { id: string; code: string; hallId: string; label: string; note: string; order: number; updatedAt: number | null };

const s = (v: unknown) => (typeof v === 'string' ? cleanText(v) : typeof v === 'number' ? String(v) : '');
const n = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

export function toHall(id: string, d: Record<string, unknown> | undefined): Hall {
  const r = d ?? {};
  const color = s(r.color);
  return { id, name: s(r.name) || 'Adsız salon', floor: s(r.floor), description: s(r.description), color: /^#[0-9a-f]{6}$/i.test(color) ? color : null, order: n(r.order), updatedAt: toMillis(r.updatedAt) };
}

export function toShelf(id: string, d: Record<string, unknown> | undefined): Shelf {
  const r = d ?? {};
  return { id, code: s(r.code) || '?', hallId: s(r.hallId), label: s(r.label), note: s(r.note), order: n(r.order), updatedAt: toMillis(r.updatedAt) };
}
