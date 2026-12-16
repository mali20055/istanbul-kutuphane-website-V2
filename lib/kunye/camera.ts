'use client';
// Künye fotoğrafı için kamera: barkoddan farklı olarak yüksek çözünürlük ister (küçük puntolu yazı okunacak).
// Çekim: Chrome/Android'de ImageCapture.takePhoto (tam çözünürlük, flaş kapalı); olmazsa görüntü karesi.

type PhotoCaps = { fillLightMode?: string[] };
type ImageCaptureLike = { takePhoto(settings?: { fillLightMode?: string }): Promise<Blob>; getPhotoCapabilities?(): Promise<PhotoCaps> };
type ImageCaptureCtor = new (track: MediaStreamTrack) => ImageCaptureLike;

/** Arka kamera, olabilen en yüksek çözünürlükte (4K'ya dek); sürekli odak destekleniyorsa açılır. */
export async function openPhotoCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('getUserMedia yok'), { name: 'NotFoundError' });
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } },
  });
  const track = stream.getVideoTracks()[0];
  try {
    await track?.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] });
  } catch {
    // odak ayarı desteklenmiyor: sorun değil
  }
  return stream;
}

function grabFrame(video: HTMLVideoElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  c.getContext('2d')!.drawImage(video, 0, 0, c.width, c.height);
  return c;
}

/**
 * Bir kare çeker. Görüntü akışı düşük çözünürlükteyse (uzun kenar < 2400) ve tarayıcı destekliyorsa tam
 * çözünürlüklü fotoğraf istenir; 4 sn'de gelmezse ya da hata verirse görüntü karesine düşülür.
 */
export async function capture(video: HTMLVideoElement, stream: MediaStream | null): Promise<{ blob: Blob } | { canvas: HTMLCanvasElement }> {
  const track = stream?.getVideoTracks()[0];
  const IC = (globalThis as { ImageCapture?: ImageCaptureCtor }).ImageCapture;
  if (track && IC && Math.max(video.videoWidth, video.videoHeight) < 2400) {
    try {
      const ic = new IC(track);
      const caps = await ic.getPhotoCapabilities?.().catch(() => undefined);
      const settings = caps?.fillLightMode?.includes('off') ? { fillLightMode: 'off' } : undefined;
      const blob = await Promise.race([ic.takePhoto(settings), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), 4000))]);
      if (blob.size > 0) return { blob };
    } catch {
      // görüntü karesine düş
    }
  }
  if (!video.videoWidth) throw new Error('Kamera görüntüsü yok');
  return { canvas: grabFrame(video) };
}
