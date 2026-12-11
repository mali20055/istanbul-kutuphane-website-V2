// Fixture modu (sadece geliştirme): örnek veriyi geliştirme API'sinden bir kez yükler.
// Kaynak sırası: .data/fixtures/books.json (npm run scripts:fixture) → tests/fixtures/books.sample.json.
import type { BooksSource } from './types';

export const fixtureBooksSource: BooksSource = {
  subscribe(onSnap, onError) {
    let cancelled = false;
    fetch('/api/dev/fixture')
      .then((r) => {
        if (!r.ok) throw new Error(`Fixture yüklenemedi (${r.status})`);
        return r.json() as Promise<{ books: Array<Record<string, unknown>> }>;
      })
      .then(({ books }) => {
        if (cancelled) return;
        onSnap({
          changes: books.map((b) => ({ type: 'added' as const, id: String(b.id ?? ''), data: b })),
          fromCache: false,
          hasPendingWrites: false,
        });
      })
      .catch((e: unknown) => {
        if (!cancelled) onError(e instanceof Error ? e : new Error(String(e)));
      });
    return () => {
      cancelled = true;
    };
  },
};
