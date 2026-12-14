// Salon ve raf belgeleri (DATA.md §5). Okuma asla hata fırlatmaz.
import { cleanText, toMillis } from '@/lib/books/schema';

export type Hall = {
  id: string;
  name: string;
  floor: string;
  description: string;
  color: string | null;
  order: number;
  updatedAt: number | null;
  /** 3D plan (K-30): `lib/plan/model.ts` JSON'u; yoksa ''. */
  plan: string;
};
/** Raf sayımında okutulup henüz kitapla eşleştirilmemiş barkod (raf belgesinde `pending.{key}`). */
export type PendingScan = { key: string; isbn: string; pos: number | null; at: number; by: string };
export type Shelf = {
  id: string;
  code: string;
  hallId: string;
  label: string;
  note: string;
  order: number;
  updatedAt: number | null;
  /** Eşleşmeyi bekleyen okutmalar, okutma sırasıyla. */
  pending: PendingScan[];
};

const s = (v: unknown) => (typeof v === 'string' ? cleanText(v) : typeof v === 'number' ? String(v) : '');
const n = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

export function toHall(id: string, d: Record<string, unknown> | undefined): Hall {
  const r = d ?? {};
  const color = s(r.color);
  return { id, name: s(r.name) || 'Adsız salon', floor: s(r.floor), description: s(r.description), color: /^#[0-9a-f]{6}$/i.test(color) ? color : null, order: n(r.order), updatedAt: toMillis(r.updatedAt), plan: typeof r.plan === 'string' ? r.plan : '' };
}

export function toShelf(id: string, d: Record<string, unknown> | undefined): Shelf {
  const r = d ?? {};
  return {
    id,
    code: s(r.code) || '?',
    hallId: s(r.hallId),
    label: s(r.label),
    note: s(r.note),
    order: n(r.order),
    updatedAt: toMillis(r.updatedAt),
    pending: toPending(r.pending),
  };
}

function toPending(v: unknown): PendingScan[] {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return [];
  const out: PendingScan[] = [];
  for (const [key, raw] of Object.entries(v as Record<string, unknown>)) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const isbn = s(r.isbn);
    if (!isbn) continue;
    const pos = typeof r.pos === 'number' && Number.isFinite(r.pos) ? r.pos : null;
    out.push({ key, isbn, pos, at: toMillis(r.at) ?? 0, by: s(r.by) });
  }
  return out.sort((a, b) => a.at - b.at);
}
