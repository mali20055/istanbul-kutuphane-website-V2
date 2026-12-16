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
    // Sayfalar ağdan gelir (SW: gezinti ağ önce), yani açılan sayfa zaten en yeni sürümdür; bekleyen
    // SW yalnız önbellek katmanıdır. Bu yüzden açılışta bulunan yeni SW sessizce devreye alınır.
    // Bildirim yalnız sayfa uzun süre açıkken yeni sürüm yayınlanırsa çıkar (o zaman sayfa gerçekten eskidir).
    // Eski davranış: her açılışta bekleyen SW için "Yeni sürüm hazır" çıkıyordu; normal yenileme bekleyen
    // SW'yi devreye almadığından bildirim kaybolmuyordu.
    const loadedAt = Date.now();
    let reloadOnSwitch = false;
    let refreshing = false;
    const onController = () => {
      if (!reloadOnSwitch || refreshing) return;
      refreshing = true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onController);
    const activate = (w: ServiceWorker) => w.postMessage('SKIP_WAITING');
    let announced = false;
    const announce = (w: ServiceWorker) => {
      if (announced) return;
      announced = true;
      toast('Sitenin yeni sürümü yayınlandı.', {
        duration: 20000,
        action: {
          label: 'Yenile',
          onClick: () => {
            // Form doluyken otomatik yenileme yok: kullanıcı kendisi basar.
            reloadOnSwitch = true;
            activate(w);
          },
        },
        // Kapatılırsa sessizce devreye al; sonraki gezintide yeni sayfa zaten ağdan gelir.
        onDismiss: () => activate(w),
        onAutoClose: () => activate(w),
      });
    };
    const onWaiting = (w: ServiceWorker) => {
      if (!navigator.serviceWorker.controller) return; // ilk kurulum: bildirim yok
      if (Date.now() - loadedAt < 60_000) activate(w);
      else announce(w);
    };
    let timer = 0;
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        if (reg.waiting) activate(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          w?.addEventListener('statechange', () => {
            if (w.state === 'installed') onWaiting(w);
          });
        });
        timer = window.setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      })
      .catch((e) => console.warn('[sw] kaydedilemedi', e));
    return () => {
      window.clearInterval(timer);
      navigator.serviceWorker.removeEventListener('controllerchange', onController);
    };
  }, []);

  // Kalıcı depolama (H15): yoksa tarayıcı yer daralınca çevrimdışı kataloğu (IndexedDB) ve kapakları
  // silebilir. Firefox bunu bir izin penceresiyle sorar; ziyaretçiyi rahatsız etmemek için yalnız sahip
  // oturumunda ya da ana ekrana kurulmuş uygulamada istenir. Chrome/Safari sessizce karar verir.
  useEffect(() => {
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
    if (!(signedIn || standalone) || !navigator.storage?.persist) return;
    void navigator.storage
      .persisted()
      .then((p) => (p ? true : navigator.storage.persist()))
      .catch(() => {});
  }, [signedIn]);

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
