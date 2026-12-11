// Sadece geliştirme: fixture veri kaynağına örnek kitapları verir. Üretimde 404.
// Sıra: .data/fixtures/books.json (canlıdan salt okunur üretilmiş, git'e girmez) → tests/fixtures/books.sample.json.
import fs from 'node:fs/promises';
import path from 'node:path';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return new Response('Not found', { status: 404 });
  }
  const root = process.cwd();
  const candidates = [
    path.join(root, '.data', 'fixtures', 'books.json'),
    path.join(root, 'tests', 'fixtures', 'books.sample.json'),
  ];
  for (const file of candidates) {
    try {
      const raw = JSON.parse(await fs.readFile(file, 'utf8')) as unknown;
      const books = Array.isArray(raw) ? raw : (raw as { books?: unknown[] }).books ?? [];
      return Response.json({ source: path.relative(root, file), books });
    } catch {
      // sonraki adaya geç
    }
  }
  return Response.json({ source: null, books: [] });
}
