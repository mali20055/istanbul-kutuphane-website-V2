import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: { images: { mimeType: string; data: string }[]; hint: string }[] = [];
let behaviour: 'ok' | '429' | 'boom' = 'ok';
vi.mock('@/lib/server/kunye', () => ({
  readKunye: async (images: { mimeType: string; data: string }[], hint: string) => {
    calls.push({ images, hint });
    if (behaviour === '429') throw Object.assign(new Error('quota'), { status: 429 });
    if (behaviour === 'boom') throw new Error('model down');
    return { isKunye: true, title: 'Galata', isbns: [] };
  },
}));

process.env.NEXT_PUBLIC_DATA_SOURCE = 'fixture';
process.env.GEMINI_API_KEY = 'test';
const { POST } = await import('@/app/api/kunye/route');

function req(files: File[], { token = 'fixture-token', origin }: { token?: string; origin?: string } = {}) {
  const fd = new FormData();
  for (const f of files) fd.append('foto', f);
  fd.append('amac', 'form');
  const headers: Record<string, string> = { authorization: `Bearer ${token}`, host: 'localhost' };
  if (origin) headers.origin = origin;
  return new Request('http://localhost/api/kunye', { method: 'POST', body: fd, headers });
}
const jpg = (n = 10) => new File([new Uint8Array(n)], 'a.jpg', { type: 'image/jpeg' });

beforeEach(() => {
  calls.length = 0;
  behaviour = 'ok';
});

describe('/api/kunye', () => {
  it('sahip: fotoğrafı okur, base64 ve amaç notuyla', async () => {
    const res = await POST(req([jpg(), jpg()]));
    expect(res.status).toBe(200);
    expect((await res.json()).okuma.title).toBe('Galata');
    expect(calls[0].images).toHaveLength(2);
    expect(calls[0].images[0].mimeType).toBe('image/jpeg');
    expect(calls[0].hint).toMatch(/form/);
  });
  it('giriş yoksa 401, başka siteden 403', async () => {
    expect((await POST(req([jpg()], { token: '' }))).status).toBe(401);
    expect((await POST(req([jpg()], { origin: 'https://kotu.example' }))).status).toBe(403);
    expect(calls).toHaveLength(0);
  });
  it('görsel olmayan dosya 415, 3ten fazla fotoğraf 400, fotoğrafsız 400', async () => {
    expect((await POST(req([new File(['x'], 'a.pdf', { type: 'application/pdf' })]))).status).toBe(415);
    expect((await POST(req([jpg(), jpg(), jpg(), jpg()]))).status).toBe(400);
    expect((await POST(req([]))).status).toBe(400);
  });
  it('model kotası 429, diğer model hataları 502 (istemci yeniden dener)', async () => {
    behaviour = '429';
    expect((await POST(req([jpg()]))).status).toBe(429);
    behaviour = 'boom';
    expect((await POST(req([jpg()]))).status).toBe(502);
  });
});
