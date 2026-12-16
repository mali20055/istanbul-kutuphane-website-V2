'use client';
// Çöp kutusuna taşı + 10 sn "Geri al" bildirimi (PRODUCT.md §5.4).
import { toast } from 'sonner';
import { restoreBooks, trashBooks } from './mutations';
import { formatNumber } from '@/lib/format/number';
import { CommitError } from '@/lib/backend/types';
import { syncNote, writeErrorMessage } from './write-feedback';

export async function trashWithUndo(ids: string[]) {
  let note = '';
  try {
    note = syncNote(await trashBooks(ids));
  } catch (e) {
    // Kopya + silme aynı partide: yarım kalan bir kitap yoktur, ama bazı partiler yazılmış olabilir.
    toast.error(e instanceof CommitError && e.committed > 0 ? writeErrorMessage(e, 2) : 'Çöp kutusuna taşınamadı. Bağlantını kontrol edip tekrar dene.');
    return false;
  }
  toast.success((ids.length > 1 ? `${formatNumber(ids.length)} kitap çöp kutusuna taşındı.` : 'Çöp kutusuna taşındı.') + note, {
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
