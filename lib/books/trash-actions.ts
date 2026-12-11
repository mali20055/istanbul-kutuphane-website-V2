'use client';
// Çöp kutusuna taşı + 10 sn "Geri al" bildirimi (PRODUCT.md §5.4).
import { toast } from 'sonner';
import { restoreBooks, trashBooks } from './mutations';
import { formatNumber } from '@/lib/format/number';

export async function trashWithUndo(ids: string[]) {
  try {
    await trashBooks(ids);
  } catch {
    toast.error('Çöp kutusuna taşınamadı. Bağlantını kontrol edip tekrar dene.');
    return false;
  }
  toast.success(ids.length > 1 ? `${formatNumber(ids.length)} kitap çöp kutusuna taşındı.` : 'Çöp kutusuna taşındı.', {
    duration: 10_000,
    action: {
      label: 'Geri al',
      onClick: () => {
        restoreBooks(ids).then(
          () => toast.success('Geri alındı.'),
          () => toast.error('Geri alınamadı. Ayarlar → Çöp kutusu’ndan geri yükleyebilirsin.'),
        );
      },
    },
  });
  return true;
}
