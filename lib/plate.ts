'use client';
// Gravür levhaları (K-35 hero, K-36 sayfa başlıkları): beyaz + saydamlık maske dosyaları. Renk sayfada CSS
// maskesiyle verilir. Dosya sayfa çizildikten sonra, boşta, ekrana uygun boyut ve biçimle yüklenir.
import { useEffect, type RefObject } from 'react';

/** Bir levhanın dosyaları: büyük ekran AVIF, küçük ekran AVIF, AVIF desteklemeyen tarayıcı için WebP. */
export type PlateFiles = { big: string; small: string; webp: string; bigFrom: number };

export function plateFiles(name: string): PlateFiles {
  return { big: `/img/levha/${name}-1600.avif`, small: `/img/levha/${name}-800.avif`, webp: `/img/levha/${name}-800.webp`, bigFrom: 900 };
}

export const VAVASSORE: PlateFiles = { big: '/img/vavassore-2000.avif', small: '/img/vavassore-1000.avif', webp: '/img/vavassore-1000.webp', bigFrom: 1300 };

// 1×1 AVIF (sharp ile üretildi): çözülebiliyorsa AVIF
const AVIF_1PX =
  'data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAG1pZjFhdmlmbWlhZgAAANZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAAA+gABAAAAAAAAAB0AAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABhdjAxAAAAAA5waXRtAAAAAAABAAAAVmlwcnAAAAA4aXBjbwAAAAxhdjFDgSACAAAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAABZpcG1hAAAAAAAAAAEAAQOBAgMAAAAlbWRhdBIACgc4AAaQENBpMhAZQmMEwAA0AACQQM6Xt10S';
let avif: Promise<boolean> | null = null;
export function supportsAvif(): Promise<boolean> {
  avif ??= new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i.width > 0);
    i.onerror = () => res(false);
    i.src = AVIF_1PX;
  });
  return avif;
}

/** Kutunun genişliğine (ve piksel yoğunluğuna) göre dosya. */
export async function pickPlate(files: PlateFiles, cssWidth: number): Promise<string> {
  if (!(await supportsAvif())) return files.webp;
  return cssWidth * Math.min(2, window.devicePixelRatio || 1) > files.bigFrom ? files.big : files.small;
}

/**
 * Levhayı boşta yükler; çözülünce `varName` CSS değişkenine url'yi, `data-{flag}="ready"` işaretini koyar.
 * Görsel gelmeden de sayfa tam ve okunur; levha yalnız süstür.
 */
export function usePlate(ref: RefObject<HTMLElement | null>, files: PlateFiles | null, varName = '--plate', flag = 'plate') {
  useEffect(() => {
    const el = ref.current;
    if (!el || !files) return;
    let off = false;
    const start = async () => {
      const url = await pickPlate(files, el.clientWidth || window.innerWidth);
      const img = new Image();
      // CSS maskesi dosyayı CORS kipinde ister; burada da öyle istenmezse aynı dosya iki kez iner (H17)
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.src = url;
      await img.decode().catch(() => {});
      if (off) return;
      el.style.setProperty(varName, `url("${url}")`);
      el.dataset[flag] = 'ready';
    };
    // Safari'de requestIdleCallback yok
    const idle = 'requestIdleCallback' in window;
    const id = idle ? window.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 400);
    return () => {
      off = true;
      if (idle) window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [ref, files, varName, flag]);
}

/**
 * Kandil: ince işaretçide (fare) ışık imleci izler. Işık, kökün içindeki `.lamp-light` diskleridir; yalnız
 * `transform` yazılır (CSS geçişiyle yumuşar, ekran kartında taşınır). Kökteki `data-lamp="hand"` CSS'teki
 * kendi kendine gezintiyi durdurur.
 */
export function useLamp(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const lights = [...el.querySelectorAll<HTMLElement>('.lamp-light')];
    if (!lights.length) return;
    let raf = 0;
    let cx = 0;
    let cy = 0;
    const onMove = (e: PointerEvent) => {
      cx = e.clientX;
      cy = e.clientY;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          // Önce hepsini oku, sonra yaz (zorunlu yerleşim tekrarlanmasın)
          const at = lights.map((l) => {
            const r = (l.offsetParent ?? el).getBoundingClientRect();
            // Diskin merkezi, dönüşümsüz hâlde kabın sol üstüne göre: offsetLeft (negatif kenar boşluğu dahil) + yarıçap
            return [cx - r.left - (l.offsetLeft + l.offsetWidth / 2), cy - r.top - (l.offsetTop + l.offsetHeight / 2)] as const;
          });
          el.dataset.lamp = 'hand';
          lights.forEach((l, i) => {
            const [x, y] = at[i]!;
            l.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          });
        });
    };
    el.addEventListener('pointermove', onMove);
    return () => {
      el.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref, enabled]);
}
