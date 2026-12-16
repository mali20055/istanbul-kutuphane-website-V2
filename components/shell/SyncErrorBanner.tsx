'use client';
// Senkron hatası (ör. izin reddi): insan diliyle mesaj + tekrar dene (PRODUCT.md §6).
// Kitaplar, salonlar ve raflar birlikte izlenir (H27): raf okunamazsa plan ve sayım sessizce boş kalmasın.
import { AlertTriangle } from 'lucide-react';
import { booksStore, hallsStore, shelvesStore } from '@/lib/books/store';
import { useIsOwner } from '@/lib/auth/AuthProvider';

export function SyncErrorBanner() {
  const books = booksStore.useStatus();
  const halls = hallsStore.useStatus();
  const shelves = shelvesStore.useStatus();
  const owner = useIsOwner();
  const failed = [books, halls, shelves].filter((s) => s.phase === 'error');
  if (!failed.length) return null;
  const denied = failed.some((s) => s.errorCode === 'permission-denied');
  const booksOk = books.phase !== 'error';
  // İzin reddi bağlantı sorunu değildir: ziyaretçiye "bağlantını kontrol et" denmez (K-26).
  const message = denied
    ? owner
      ? 'Firestore kuralları okumaya izin vermiyor. Repodaki firestore.rules yayımlanmış mı?'
      : 'Katalog şu an herkese açık değil. Biraz sonra yeniden dene.'
    : booksOk
      ? 'Salon ve raf bilgisi sunucudan alınamadı. Bağlantını kontrol edip tekrar dene.'
      : 'Katalog sunucudan alınamadı. Bağlantını kontrol edip tekrar dene.';
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-coral/40 bg-coral/10 px-4 py-2 text-center t-ui-s text-ink">
      <AlertTriangle className="h-4 w-4 shrink-0 text-coral" aria-hidden />
      {message}
      <button
        type="button"
        className="min-h-11 rounded-s px-3 font-bold text-gold hover:bg-gold/10"
        onClick={() => {
          // Eldeki veri silinmeden yeniden bağlanır (H23).
          if (books.phase === 'error') booksStore.restart();
          if (halls.phase === 'error') hallsStore.restart();
          if (shelves.phase === 'error') shelvesStore.restart();
        }}
      >
        Tekrar dene
      </button>
    </div>
  );
}
