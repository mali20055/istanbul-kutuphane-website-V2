'use client';
// Künye fotoğrafı: tarayıcıda küçült (gönderilecek ~2000 px JPEG + liste için küçük önizleme) ve /api/kunye'ye gönder.
// Canvas'tan yeniden kodlama EXIF/GPS bilgisini siler (bilinçli).
import { getBackend } from '@/lib/backend';
import { decode, ImageError, normalize, renderCrop, scaled, toBlob } from '@/lib/images/pipeline';
import { normalizeRead, type KunyeRead } from './read';

/** Gönderilen görüntünün uzun kenarı: küçük puntolu künye için yeterli, Vercel'in 4,5 MB gövde sınırının çok altında. */
export const SEND_EDGE = 2000;
const THUMB_EDGE = 360;

export type Prepared = { send: Blob; thumb: Blob };

/** Tuvaldeki kare → gönderilecek JPEG + önizleme. */
export async function prepareCanvas(canvas: HTMLCanvasElement): Promise<Prepared> {
  const send = await toBlob(scaled(canvas, SEND_EDGE), 'image/jpeg', 0.86);
  const thumb = await toBlob(scaled(canvas, THUMB_EDGE), 'image/jpeg', 0.72);
  if (!send || !thumb) throw new ImageError('Fotoğraf sıkıştırılamadı.');
  return { send, thumb };
}

/** Fotoğraf dosyası → gönderilecek JPEG + önizleme. HEIC de olur; EXIF yönü uygulanır. */
export async function preparePhoto(file: Blob): Promise<Prepared> {
  const src = await decode(await normalize(file));
  try {
    return await prepareCanvas(renderCrop(src, null, 0));
  } finally {
    src.close();
  }
}

export type ReadErrorKind = 'ag' | 'sinir' | 'yapilandirma' | 'yetki' | 'buyuk' | 'sunucu';

export class ReadError extends Error {
  constructor(
    readonly kind: ReadErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'ReadError';
  }
  /** Bekleyip yeniden denemek işe yarar mı? */
  get retryable() {
    return this.kind === 'ag' || this.kind === 'sinir' || this.kind === 'sunucu';
  }
}

export const READ_ERROR_TEXT: Record<ReadErrorKind, string> = {
  ag: 'Bağlantı yok; bağlantı gelince okunacak.',
  sinir: 'Okuma sınırına gelindi; biraz sonra yeniden denenecek.',
  yapilandirma: 'Künye okuma bu sunucuda kurulu değil (yapay zekâ anahtarı yok).',
  yetki: 'Oturum kapanmış. Panele yeniden giriş yap.',
  buyuk: 'Fotoğraf çok büyük.',
  sunucu: 'Okunamadı; yeniden denenecek.',
};

/** 1–3 fotoğrafı (aynı kitap) okutur. `amac: 'form'` kitap formundan çağrıldığını söyler. */
export async function readPhotos(photos: Blob[], opts: { amac?: 'sayim' | 'form'; signal?: AbortSignal } = {}): Promise<KunyeRead> {
  const token = await (await getBackend()).idToken();
  const fd = new FormData();
  photos.slice(0, 3).forEach((b, i) => fd.append('foto', b, `kunye-${i + 1}.jpg`));
  fd.append('amac', opts.amac ?? 'sayim');
  let res: Response;
  // AbortSignal.any her tarayıcıda yok (eski iOS): dış iptal ve süre aşımı elle birleştirilir
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 70_000);
  const onAbort = () => ac.abort();
  if (opts.signal?.aborted) onAbort();
  else opts.signal?.addEventListener('abort', onAbort, { once: true });
  try {
    res = await fetch('/api/kunye', { method: 'POST', headers: { Authorization: `Bearer ${token ?? ''}` }, body: fd, signal: ac.signal });
  } catch (e) {
    if (opts.signal?.aborted) throw e;
    throw new ReadError('ag', READ_ERROR_TEXT.ag);
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
  if (res.ok) {
    const body = (await res.json().catch(() => null)) as { okuma?: unknown } | null;
    return normalizeRead(body?.okuma);
  }
  const kind: ReadErrorKind =
    res.status === 401 || res.status === 403 ? 'yetki' : res.status === 413 || res.status === 415 ? 'buyuk' : res.status === 429 ? 'sinir' : res.status === 503 ? 'yapilandirma' : 'sunucu';
  throw new ReadError(kind, READ_ERROR_TEXT[kind]);
}
