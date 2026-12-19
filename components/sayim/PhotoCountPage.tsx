'use client';
// /panel/sayim/fotograf: raf seçilmemişse raf listesi, seçilmişse fotoğrafla sayım oturumu (?raf=).
import { useRouter, useSearchParams } from 'next/navigation';
import { useShelvesMap, useSyncStatus } from '@/lib/books/store';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShelfPicker } from './ShelfPicker';
import { PhotoCount } from './PhotoCount';

export function PhotoCountPage() {
  const params = useSearchParams();
  const router = useRouter();
  const shelves = useShelvesMap();
  const status = useSyncStatus();
  const shelfId = params.get('raf');
  const shelf = shelfId ? shelves.get(shelfId) : undefined;

  if (shelfId && !shelf) {
    if (status.phase !== 'ready' || !shelves.size) return <p className="px-4 py-10 text-center t-ui text-ink-2">Raflar yükleniyor…</p>;
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <EmptyState page title="Bu raf bulunamadı" action={<ButtonLink href="/panel/sayim/fotograf">Raf seç</ButtonLink>}>
          Silinmiş ya da başka bir kitaplığa ait olabilir.
        </EmptyState>
      </div>
    );
  }
  if (shelf) return <PhotoCount key={shelf.id} shelf={shelf} />;
  return <ShelfPicker mode="photo" onPick={(id) => router.push(`/panel/sayim/fotograf?raf=${encodeURIComponent(id)}`)} />;
}
