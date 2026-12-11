'use client';
// SW kaydı, "Yeni sürüm hazır" bildirimi ve bekleyen kapak kuyruğu (PWA.md §3, §5; ADD_BOOK.md §7).
import { useEffect } from 'react';
import { toast } from 'sonner';
import { processQueue } from '@/lib/images/pending';
import { useAuth } from '@/lib/auth/AuthProvider';

export function PwaClient() {
  const auth = useAuth();
  const signedIn = auth.status === 'signed-in';

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    let refreshing = false;
    // İlk ziyarette SW `clients.claim()` ile denetimi alınca da controllerchange gelir; o an yenilemek
    // sayfayı (yarım yazılmış parolayla birlikte) sebepsizce yeniden yükler. Yalnız güncellemede yenile.
    let hadController = !!navigator.serviceWorker.controller;
    const onController = () => {
      if (refreshing || !hadController) return;
      refreshing = true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onController);
    const announce = (w: ServiceWorker) =>
      toast('Yeni sürüm hazır.', {
        duration: Infinity,
        action: {
          label: 'Yenile',
          onClick: () => {
            // Form doluyken otomatik yenileme yok: kullanıcı kendisi basar.
            hadController = true;
            w.postMessage('SKIP_WAITING');
          },
        },
      });
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) announce(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          w?.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) announce(w);
          });
        });
        const iv = window.setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
        return () => window.clearInterval(iv);
      })
      .catch((e) => console.warn('[sw] kaydedilemedi', e));
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onController);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const run = () => void processQueue();
    const t = window.setTimeout(run, 3000);
    window.addEventListener('online', run);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('online', run);
    };
  }, [signedIn]);

  return null;
}
