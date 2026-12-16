'use client';
// Çevrimdışı şeridi (PRODUCT.md §6) ve gönderilmeyi bekleyen yazmalar (H4).
// Firestore yazmaları cihazda (IndexedDB) kuyruğa alır, sayfa kapansa da sonraki açılışta gönderir; yalnız
// çıkış yapmak kuyruğu siler (Panel bunu sorar). Kuyruk birkaç saniyeden uzun sürerse sayısı görünür. Sunucu bir yazmayı sonradan reddederse uyarı çıkar.
import { useEffect, useState } from 'react';
import { CloudOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useOnline } from '@/lib/hooks/useOnline';
import { onWriteRejected, usePendingWriteCount } from '@/lib/backend/pending';
import { booksStore } from '@/lib/books/store';

const SHOW_AFTER_MS = 3000;

function pendingText(n: number) {
  return n > 0 ? `${n.toLocaleString('tr-TR')} değişiklik gönderilmeyi bekliyor` : 'Gönderilmemiş değişiklikler var';
}

export function OfflineBanner() {
  const online = useOnline();
  const count = usePendingWriteCount();
  const status = booksStore.useStatus();
  const pending = count > 0 || status.hasPendingWrites;
  // Normal bir kayıt bir saniyede onaylanır; şerit yalnız kuyruk uzun sürerse görünür (titremesin).
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setLate(true), SHOW_AFTER_MS);
    return () => {
      clearTimeout(t);
      setLate(false);
    };
  }, [pending]);

  useEffect(
    () =>
      onWriteRejected((e) => {
        const code = (e as { code?: string } | null)?.code;
        toast.error(
          code === 'permission-denied'
            ? 'Bir değişiklik kitaplığa kaydedilemedi: izin yok. Oturumun kapanmış olabilir; yeniden giriş yapıp değişikliği tekrar dene.'
            : 'Bir değişiklik kitaplığa kaydedilemedi. Son yaptığın işi kontrol edip tekrar dene.',
          { duration: 12000 },
        );
      }),
    [],
  );

  if (!online) {
    return (
      <div role="status" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 border-b border-amber/40 bg-amber/10 px-4 py-1.5 text-center t-ui-s text-ink">
        <CloudOff className="h-4 w-4 shrink-0 text-amber" aria-hidden />
        Çevrimdışısın. Son senkronize katalog gösteriliyor.
        {pending ? <span className="font-bold">{pendingText(count)}; bağlantı gelince gönderilecek.</span> : null}
      </div>
    );
  }
  if (!(pending && late)) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 border-b border-amber/40 bg-amber/10 px-4 py-1.5 text-center t-ui-s text-ink">
      <RefreshCw className="h-4 w-4 shrink-0 text-amber motion-safe:animate-spin" aria-hidden />
      {pendingText(count)}. Bu cihazda saklı; gönderilince şerit kaybolur.
    </div>
  );
}
