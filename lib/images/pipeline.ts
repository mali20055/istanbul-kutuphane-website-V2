// Görsel hattı (ADD_BOOK.md §3): doğrula → (HEIC→JPEG) → EXIF yönüyle çöz → kırp/döndür → 1600 JPEG + 480 WebP.
// Canvas'tan yeniden kodlama EXIF/GPS bilgisini siler (bilinçli).

export const MAX_INPUT = 25 * 1024 * 1024;
const OK_TYPES = /^image\/(jpeg|png|webp|gif|heic|heif|avif|bmp)$/i;

export class ImageError extends Error {}

export function isHeic(f: Blob & { name?: string }) {
  return /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name ?? '');
}

export function validate(file: Blob & { name?: string }) {
  if (file.size > MAX_INPUT) throw new ImageError('Dosya 25 MB’tan büyük. Daha küçük bir görsel dene.');
  if (!OK_TYPES.test(file.type) && !isHeic(file)) throw new ImageError('Bu dosya bir görsel değil. JPEG, PNG, WebP ya da HEIC seç.');
}

/** HEIC ise JPEG'e çevirir (heic2any yalnızca gerektiğinde yüklenir). */
export async function normalize(file: Blob & { name?: string }): Promise<Blob> {
  validate(file);
  if (!isHeic(file)) return file;
  // Safari HEIC'i kendisi çözebilir.
  try {
    // Yalnız çözülebiliyor mu diye bakılır; açılan görüntü hemen bırakılır (bellek).
    (await createImageBitmap(file)).close();
    return file;
  } catch {
    /* çeviriye düş */
  }
  const { default: heic2any } = await import('heic2any');
  const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
  return Array.isArray(out) ? out[0] : out;
}

export async function decode(blob: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    throw new ImageError('Görsel açılamadı. Başka bir dosya dene.');
  }
}

export type CropArea = { x: number; y: number; width: number; height: number };

/** Kırpma tuvalinin en uzun kenarı (3200² ≈ 10 MP, iOS tuval sınırının altında). */
export const CROP_MAX_EDGE = 3200;

/**
 * Döndürülmüş kaynaktan kırpılmış alanı çizer. `area` react-easy-crop'un döndürülmüş görüntü
 * koordinatlarındaki piksel alanıdır.
 */
export function renderCrop(src: ImageBitmap, area: CropArea | null, rotation: number): HTMLCanvasElement {
  const rad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const bw = src.width * cos + src.height * sin;
  const bh = src.width * sin + src.height * cos;
  const a = area ?? { x: 0, y: 0, width: bw, height: bh };
  // iPhone'da tuval en çok ~16,7 MP olabilir; 24 MP fotoğrafta "Atla" tuvali aşıp boş görüntü verirdi.
  // Çıktı zaten en çok 1600 px: kırpılan alan uzun kenarı 3200 px'i geçmeyecek biçimde küçültülerek çizilir.
  const k = Math.min(1, CROP_MAX_EDGE / Math.max(a.width, a.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(a.width * k));
  c.height = Math.max(1, Math.round(a.height * k));
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(k, k);
  ctx.translate(-a.x, -a.y);
  ctx.translate(bw / 2, bh / 2);
  ctx.rotate(rad);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

export function scaled(src: HTMLCanvasElement, longEdge: number) {
  const k = Math.min(1, longEdge / Math.max(src.width, src.height));
  if (k === 1) return src;
  // Adım adım küçültme: büyük oranlarda kenar tırtığı azalır.
  let cur = src;
  let w = src.width;
  let h = src.height;
  const tw = Math.round(src.width * k);
  const th = Math.round(src.height * k);
  while (w / 2 > tw) {
    w = Math.round(w / 2);
    h = Math.round(h / 2);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, w, h);
    cur = c;
  }
  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  const x = out.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(cur, 0, 0, tw, th);
  return out;
}

export function toBlob(c: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> {
  return new Promise((r) => c.toBlob(r, type, q));
}

/** Baskın renk: kapak sırtı ve yüklenirken zemin (DATA.md §5 coverColor). */
export function dominantColor(c: HTMLCanvasElement): string {
  const s = document.createElement('canvas');
  s.width = 24;
  s.height = 36;
  const x = s.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(c, 0, 0, 24, 36);
  const d = x.getImageData(0, 0, 24, 36).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const max = Math.max(d[i], d[i + 1], d[i + 2]);
    const min = Math.min(d[i], d[i + 1], d[i + 2]);
    // Çok açık/koyu ve gri pikseller daha az ağırlık alır
    const w = 0.2 + (max - min) / 255;
    r += d[i] * w;
    g += d[i + 1] * w;
    b += d[i + 2] * w;
    n += w;
  }
  // Sırtta altın yazı okunsun diye koyulaştır
  const k = 0.62;
  const hex = (v: number) => Math.round((v / n) * k).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export type Encoded = { full: Blob; thumb: Blob; color: string; width: number; height: number };

export async function encode(canvas: HTMLCanvasElement): Promise<Encoded> {
  const full = await toBlob(scaled(canvas, 1600), 'image/jpeg', 0.85);
  const small = scaled(canvas, 480);
  let thumb = await toBlob(small, 'image/webp', 0.8);
  if (!thumb || thumb.type !== 'image/webp') thumb = await toBlob(small, 'image/jpeg', 0.8);
  if (!full || !thumb) throw new ImageError('Görsel sıkıştırılamadı.');
  return { full, thumb, color: dominantColor(small), width: canvas.width, height: canvas.height };
}
