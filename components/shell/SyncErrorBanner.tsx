'use client';
// Senkron hatası (ör. izin reddi): insan diliyle mesaj + tekrar dene (PRODUCT.md §6).
import { AlertTriangle } from 'lucide-react';
import { booksStore } from '@/lib/books/store';
import { useIsOwner } from '@/lib/auth/AuthProvider';

export function SyncErrorBanner() {
  const status = booksStore.useStatus();
  const owner = useIsOwner();
  if (status.phase !== 'error') return null;
  const denied = status.errorCode === 'permission-denied';
  // İzin reddi bağlantı sorunu değildir: ziyaretçiye "bağlantını kontrol et" denmez (K-26).
  const message = denied
    ? owner
      ? 'Firestore kuralları kataloğu okumaya izin vermiyor. Repodaki firestore.rules yayımlanmış mı?'
      : 'Katalog şu an herkese açık değil. Biraz sonra yeniden dene.'
    : 'Katalog sunucudan alınamadı. Bağlantını kontrol edip tekrar dene.';
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-coral/40 bg-coral/10 px-4 py-2 text-center t-ui-s text-ink">
      <AlertTriangle className="h-4 w-4 shrink-0 text-coral" aria-hidden />
      {message}
      <button
        type="button"
        className="min-h-9 rounded-s px-2 font-bold text-gold hover:bg-gold/10"
        onClick={() => {
          booksStore.stop();
          booksStore.start();
        }}
      >
        Tekrar dene
      </button>
    </div>
  );
}
