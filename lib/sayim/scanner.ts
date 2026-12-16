'use client';
// Barkod okuyucu: tarayıcının kendi BarcodeDetector'ı (Android Chrome) varsa o; yoksa (iPhone Safari, masaüstü)
// zxing-wasm tabanlı eşdeğeri. WASM dosyası CDN'den değil kendi sitemizden gelir (/zxing/<sürüm>/):
// çevrimdışı da çalışır, service worker önbelleğe alır.

export type Code = { format: string; value: string };

/** Canlı görüntü ya da çekilmiş fotoğraf (ImageBitmap, tuval). */
export type DetectSource = HTMLVideoElement | ImageBitmap | HTMLCanvasElement;

type DetectorLike = { detect(source: DetectSource): Promise<{ format: string; rawValue: string }[]> };
type NativeCtor = {
  new (opts: { formats: string[] }): DetectorLike;
  getSupportedFormats(): Promise<string[]>;
};

/** Kitap arkası (EAN-13/8, UPC-A) ve raf etiketi (QR). */
const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'qr_code'];

export type Detector = { detect(v: DetectSource): Promise<Code[]>; native: boolean };

let cached: Promise<Detector> | null = null;

export function createDetector(): Promise<Detector> {
  cached ??= (async () => {
    const Native = (globalThis as { BarcodeDetector?: NativeCtor }).BarcodeDetector;
    if (Native) {
      try {
        const supported = await Native.getSupportedFormats();
        if (supported.includes('ean_13')) {
          const d = new Native({ formats: FORMATS.filter((f) => supported.includes(f)) });
          return { native: true, detect: async (v: DetectSource) => (await d.detect(v)).map((c) => ({ format: c.format, value: c.rawValue })) };
        }
      } catch {
        // desteklenmiyor: WASM'a düş
      }
    }
    const m = await import('barcode-detector/ponyfill');
    m.prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? `/zxing/${m.ZXING_WASM_VERSION}/${path}` : prefix + path),
      },
    });
    const d = new m.BarcodeDetector({ formats: FORMATS as never });
    return { native: false, detect: async (v: DetectSource) => (await d.detect(v as never)).map((c) => ({ format: c.format, value: c.rawValue })) };
  })().catch((e) => {
    cached = null;
    throw e;
  });
  return cached;
}

export type CameraErrorKind = 'denied' | 'missing' | 'insecure' | 'other';

export function cameraErrorKind(e: unknown): CameraErrorKind {
  const name = (e as { name?: string })?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing';
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'insecure';
  return 'other';
}

// Kamerayı açmak: lib/camera/open.ts (doğru lens, K-54).

/**
 * Telefonun kendi kamerasıyla çekilmiş fotoğraftaki barkod (web kamerası netlemeyince yedek yol, K-54).
 * Fotoğraf yan çekildiyse çizgiler dikey kalır: bulunamazsa 90° döndürülmüş hâli de denenir. ISBN önce gelir.
 */
export async function decodeImage(detector: Detector, file: Blob): Promise<Code[]> {
  const bmp = await createImageBitmap(file);
  try {
    let codes = await detector.detect(bmp).catch(() => [] as Code[]);
    if (!codes.length) {
      const c = document.createElement('canvas');
      c.width = bmp.height;
      c.height = bmp.width;
      const g = c.getContext('2d')!;
      g.translate(c.width / 2, c.height / 2);
      g.rotate(Math.PI / 2);
      g.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
      codes = await detector.detect(c).catch(() => [] as Code[]);
    }
    const isbnFirst = (c: Code) => (/^97[89]\d{10}$/.test(c.value) ? 0 : 1);
    return [...codes].sort((a, b) => isbnFirst(a) - isbnFirst(b));
  } finally {
    bmp.close();
  }
}

/** Fener (yalnız bazı Android telefonlarda). */
export function torchSupported(stream: MediaStream | null): boolean {
  const track = stream?.getVideoTracks()[0];
  const caps = track?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
  return !!caps?.torch;
}

export async function setTorch(stream: MediaStream | null, on: boolean) {
  const track = stream?.getVideoTracks()[0];
  await track?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
}

/** Kısa onay sesi ve titreşim. `kind`: başarı (tiz), dikkat (pes, iki kez). */
let audio: AudioContext | null = null;

/**
 * iPhone'da ses bağlamı ancak bir dokunuşun içinde açılır/sürdürülür; okutma bir dokunuş olmadığından bip
 * hiç çalmıyordu. Sayım ekranındaki ilk dokunuşta çağrılır.
 */
export function primeAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch {
    // ses yok
  }
}
export function feedback(kind: 'ok' | 'attention' | 'same', sound: boolean) {
  try {
    navigator.vibrate?.(kind === 'ok' ? 35 : kind === 'same' ? [20, 60, 20] : [60, 80, 60]);
  } catch {
    // titreşim yok
  }
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const tones = kind === 'ok' ? [1320] : kind === 'same' ? [990, 990] : [520, 390];
    tones.forEach((f, i) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      const t = audio!.currentTime + i * 0.12;
      o.frequency.value = f;
      o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g).connect(audio!.destination);
      o.start(t);
      o.stop(t + 0.1);
    });
  } catch {
    // ses yok
  }
}

/** Raf etiketindeki QR içeriği: `kitaplik:raf:<rafKimliği>`. */
export const SHELF_QR_PREFIX = 'kitaplik:raf:';
export const shelfFromQr = (value: string) => (value.startsWith(SHELF_QR_PREFIX) ? value.slice(SHELF_QR_PREFIX.length) : null);
