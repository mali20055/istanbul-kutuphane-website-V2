// Sadece geliştirme: scripts/dev/demo-library.mjs'in ürettiği SENTETİK kapakları verir. Üretimde 404.
import fs from 'node:fs/promises';
import path from 'node:path';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (process.env.NODE_ENV === 'production') return new Response('Not found', { status: 404 });
  const { name } = await params;
  if (!/^\d+\.jpg$/.test(name)) return new Response('Not found', { status: 404 });
  try {
    const buf = await fs.readFile(path.join(process.cwd(), '.data', 'dev-covers', name));
    return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
