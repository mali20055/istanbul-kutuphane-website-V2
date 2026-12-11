import { toBook, toMillis, type Book } from './schema';

export type TrashedBook = Book & { deletedAt: number | null; raw: Record<string, unknown> };

export function toTrashed(id: string, data: Record<string, unknown> | undefined): TrashedBook {
  const raw = data ?? {};
  return { ...toBook(id, raw).book, deletedAt: toMillis(raw.deletedAt), raw };
}
