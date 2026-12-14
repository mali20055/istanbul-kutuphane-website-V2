'use client';
// Kamera + sürekli barkod okuma. `paused` iken kamera açık kalır ama okuma durur (eşleştirme penceresi açıkken).
// Aynı kod 2,5 sn içinde ikinci kez bildirilmez. Okuma sırasında ekran kararmaz (Wake Lock).
import { useCallback, useEffect, useRef, useState } from 'react';
import { cameraErrorKind, createDetector, openCamera, setTorch, torchSupported, type CameraErrorKind, type Code } from '@/lib/sayim/scanner';

export type ScannerState = { phase: 'off' | 'starting' | 'on' } | { phase: 'error'; kind: CameraErrorKind | 'detector' };

const REPEAT_MS = 2500;
const INTERVAL_MS = 140;

export function useScanner({ active, paused, onCode }: { active: boolean; paused: boolean; onCode: (c: Code) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<ScannerState>({ phase: 'off' });
  const [torch, setTorchState] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });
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
        stream = await openCamera();
      } catch (e) {
        if (!stopped) setState({ phase: 'error', kind: cameraErrorKind(e) });
        return;
      }
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      attach();
      // Okuyucu (WASM) yüklenirken de görüntü gelsin: kutu bağlanana dek kısa aralıkla dene.
      bindTimer = window.setInterval(() => (attach(), bound && window.clearInterval(bindTimer)), 100);
      setTorchState({ available: torchSupported(stream), on: false });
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
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (bound) bound.srcObject = null;
      setState({ phase: 'off' });
    };
  }, [active]);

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

  return { videoRef, state, torch, toggleTorch, forget };
}
