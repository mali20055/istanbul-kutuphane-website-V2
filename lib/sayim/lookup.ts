'use client';
// ISBN ön önerisi (isteğe bağlı): sunucu dış kaynaklara sorar. Her hata sessizce `null` olur.
import { getBackend } from '@/lib/backend';
import type { IsbnInfo } from '@/app/api/isbn/route';

export type { IsbnInfo };

const memo = new Map<string, Promise<IsbnInfo | null>>();

export function lookupIsbn(isbn: string): Promise<IsbnInfo | null> {
  if (!memo.has(isbn)) {
    memo.set(
      isbn,
      (async () => {
        if (!navigator.onLine) return null;
        try {
          const backend = await getBackend();
          if (backend.kind === 'fixture') return null;
          const token = await backend.idToken();
          const res = await fetch('/api/isbn', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
            body: JSON.stringify({ isbn }),
            signal: AbortSignal.timeout(9000),
          });
          if (!res.ok) return null;
          return ((await res.json()) as { info: IsbnInfo | null }).info;
        } catch {
          return null;
        }
      })().then((info) => {
        // Bulunamayan/başarısız sorgu akılda tutulmaz: bağlantı gelince yeniden denenebilir.
        if (!info) memo.delete(isbn);
        return info;
      }),
    );
  }
  return memo.get(isbn)!;
}
