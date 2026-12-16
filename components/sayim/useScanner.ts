'use client';
// Kamera + sürekli barkod okuma. `paused` iken kamera açık kalır ama okuma durur (eşleştirme penceresi açıkken).
// Aynı kod 2,5 sn içinde ikinci kez bildirilmez. Okuma sırasında ekran kararmaz (Wake Lock).
// Kamera doğru lensle açılır; lens değiştirme, yakınlaştırma, dokunarak netleme ve telefonun kendi kamerasıyla
// çekilmiş fotoğraftan okuma (`scanFile`) `camera` ile gelir (K-54).
import { useCallback, useEffect, useRef, useState } from 'react';
import { cameraErrorKind, createDetector, decodeImage, setTorch, type CameraErrorKind, type Code } from '@/lib/sayim/scanner';
import { cameraCaps, useCameraApi, NO_CAMERA, openRearCamera, stopStream, type CameraInfo } from '@/lib/camera/open';

export type ScannerState = { phase: 'off' | 'starting' | 'on' } | { phase: 'error'; kind: CameraErrorKind | 'detector' };

const REPEAT_MS = 2500;
const INTERVAL_MS = 140;

export function useScanner({ active, paused, onCode }: { active: boolean; paused: boolean; onCode: (c: Code) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<ScannerState>({ phase: 'off' });
  const [torch, setTorchState] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });
  const [info, setInfo] = useState<CameraInfo>(NO_CAMERA);
  // Lens değişince kamera yeniden açılır (etkinin bağımlılığı).
  const [lensKey, setLensKey] = useState(0);
  const live = useRef({ paused, onCode });
  useEffect(() => {
    live.current = { paused, onCode };
  });
  const last = useRef<{ value: string; at: number }>({ value: '', at: 0 });

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let timer = 0;
    let lock: WakeLockSentinel | null = null;
    // Görüntü kutusu kameradan sonra da sayfaya gelebilir (telefonda alt sayfa kayarak açılır):
    // yayın, kutu her göründüğünde ona bağlanır. Açılışta bir kez bağlamak yetmez.
    let bound: HTMLVideoElement | null = null;
    let bindTimer = 0;
    const attach = () => {
      const v = videoRef.current;
      const stream = streamRef.current;
      if (!v || !stream || v.srcObject === stream) return;
      v.srcObject = stream;
      bound = v;
      void v.play().catch(() => {});
    };
    const takeLock = async () => {
      try {
        if (document.visibilityState === 'visible') lock = (await navigator.wakeLock?.request('screen')) ?? null;
      } catch {
        // pil tasarrufu vb.: önemli değil
      }
    };
    const onVisible = () => void (document.visibilityState === 'visible' && takeLock());

    (async () => {
      setState({ phase: 'starting' });
      let stream: MediaStream;
      try {
        const opened = await openRearCamera('barcode');
        stream = opened.stream;
        if (!stopped) {
          const caps = cameraCaps(stream);
          setInfo({ lenses: opened.lenses, lensId: opened.lensId, caps, zoom: caps.zoom ? Math.max(1, caps.zoom.min) : 1 });
        }
      } catch (e) {
        if (!stopped) setState({ phase: 'error', kind: cameraErrorKind(e) });
        return;
      }
      if (stopped) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      attach();
      // Okuyucu (WASM) yüklenirken de görüntü gelsin: kutu bağlanana dek kısa aralıkla dene.
      bindTimer = window.setInterval(() => (attach(), bound && window.clearInterval(bindTimer)), 100);
      setTorchState({ available: cameraCaps(stream).torch, on: false });
      let detector;
      try {
        detector = await createDetector();
      } catch {
        if (!stopped) setState({ phase: 'error', kind: 'detector' });
        return;
      }
      if (stopped) return;
      setState({ phase: 'on' });
      void takeLock();
      document.addEventListener('visibilitychange', onVisible);

      const tick = async () => {
        if (stopped) return;
        attach();
        const v = videoRef.current;
        if (v && !live.current.paused && !document.hidden && v.readyState >= 2 && v.videoWidth > 0) {
          try {
            const codes = await detector.detect(v);
            const now = Date.now();
            for (const c of codes) {
              if (c.value === last.current.value && now - last.current.at < REPEAT_MS) {
                last.current.at = now;
                continue;
              }
              last.current = { value: c.value, at: now };
              live.current.onCode(c);
              break;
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
      window.clearInterval(bindTimer);
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
      stopStream(streamRef.current);
      streamRef.current = null;
      if (bound) bound.srcObject = null;
      setState({ phase: 'off' });
    };
  }, [active, lensKey]);

  const toggleTorch = useCallback(async () => {
    const next = !torch.on;
    try {
      await setTorch(streamRef.current, next);
      setTorchState((t) => ({ ...t, on: next }));
    } catch {
      setTorchState({ available: false, on: false });
    }
  }, [torch.on]);

  /** Aynı barkodu hemen yeniden okutabilmek için (ör. "başka nüsha"). */
  const forget = useCallback(() => {
    last.current = { value: '', at: 0 };
  }, []);

  const camera = useCameraApi(streamRef, info, setInfo, () => setLensKey((k) => k + 1));

  /**
   * Telefonun kendi kamerasıyla çekilmiş fotoğraftaki barkodu okur ve canlı okumayla aynı yola verir.
   * Bulunamazsa `false`.
   */
  const scanFile = useCallback(async (file: Blob) => {
    const detector = await createDetector();
    const codes = await decodeImage(detector, file);
    if (!codes.length) return false;
    last.current = { value: codes[0].value, at: Date.now() };
    live.current.onCode(codes[0]);
    return true;
  }, []);

  return { videoRef, state, torch, toggleTorch, forget, camera, scanFile };
}
