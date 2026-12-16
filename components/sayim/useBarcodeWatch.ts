'use client';
// Künye kamerasında kısa süreli barkod okuma (K-55): fotoğraf çekildikten sonra kitap çevrilince arkadaki ISBN
// barkodu aynı kameradan, ayrı bir pencere açmadan okunur. Künye kamerası yüksek çözünürlüklü açıldığı için WASM
// okuyucuya (iPhone) görüntü küçültülerek verilir; telefonun kendi okuyucusu (Android) görüntüyü doğrudan alır.
// Saniyede ~3 kez bakılır. Görüş alanında kalan aynı barkod yeniden bildirilmez (2,5 sn görünmezse yeniden).
import { useEffect, useRef, type RefObject } from 'react';
import { createDetector, type Code, type DetectSource, type Detector } from '@/lib/sayim/scanner';

const INTERVAL_MS = 300;
const REPEAT_MS = 2500;
/** WASM okuyucuya verilen karenin uzun kenarı (EAN-13 için yeter, iPhone'da kare başına süre kısalır). */
const WASM_SIDE = 1600;

export function useBarcodeWatch(videoRef: RefObject<HTMLVideoElement | null>, active: boolean, onCodes: (codes: Code[]) => void) {
  const live = useRef(onCodes);
  useEffect(() => {
    live.current = onCodes;
  });

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let timer = 0;
    let canvas: HTMLCanvasElement | null = null;
    const last = { value: '', at: 0 };

    const frame = (d: Detector, v: HTMLVideoElement): DetectSource => {
      const k = Math.min(1, WASM_SIDE / Math.max(v.videoWidth, v.videoHeight));
      if (d.native || k === 1) return v;
      canvas ??= document.createElement('canvas');
      canvas.width = Math.round(v.videoWidth * k);
      canvas.height = Math.round(v.videoHeight * k);
      canvas.getContext('2d')?.drawImage(v, 0, 0, canvas.width, canvas.height);
      return canvas;
    };

    void (async () => {
      let detector: Detector;
      try {
        detector = await createDetector();
      } catch {
        return; // okuyucu yüklenemedi: satırdaki "Barkodla doğrula" yolu kalır
      }
      const tick = async () => {
        if (stopped) return;
        const v = videoRef.current;
        if (v && !document.hidden && v.readyState >= 2 && v.videoWidth > 0) {
          try {
            const codes = await detector.detect(frame(detector, v));
            const now = Date.now();
            const fresh = codes.filter((c) => {
              if (c.value === last.value && now - last.at < REPEAT_MS) {
                last.at = now;
                return false;
              }
              return true;
            });
            if (fresh.length) {
              last.value = fresh[0].value;
              last.at = now;
              if (!stopped) live.current(fresh);
            }
          } catch {
            // tek karelik okuma hatası: devam
          }
        }
        if (!stopped) timer = window.setTimeout(tick, INTERVAL_MS);
      };
      void tick();
    })();

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [active, videoRef]);
}
