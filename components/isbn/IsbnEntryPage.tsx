'use client';
// /panel/isbn (K-58): ISBN ve raf girişi. `?raf=` yoksa “Raf bilgisi var mı?”, `sec` hangi raf, `yok` rafsız giriş
// (yalnız ISBN, K-56/K-57), raf kimliği raflı giriş (ISBN + raf + sıra). Kip URL'de: yenileyince ve geri tuşunda kaybolmaz.
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useShelvesMap, useSyncStatus } from '@/lib/books/store';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { rememberShelf, ShelfPicker } from '@/components/sayim/ShelfPicker';
import { IsbnEntry } from './IsbnEntry';
import { RafSorusu } from './RafSorusu';
import { entryHref, rememberMode } from './mode';

export function IsbnEntryPage() {
  const params = useSearchParams();
  const router = useRouter();
  const shelves = useShelvesMap();
  const status = useSyncStatus();
  const raf = params.get('raf');
  const shelf = raf && raf !== 'sec' && raf !== 'yok' ? shelves.get(raf) : undefined;

  // Son kip “Kaldığın yerden” için hatırlanır
  useEffect(() => {
    if (raf === 'yok') rememberMode('yok');
    else if (shelf) {
      rememberMode(shelf.id);
      rememberShelf(shelf.id);
    }
  }, [raf, shelf]);

  if (!raf) return <RafSorusu />;
  if (raf === 'sec') return <ShelfPicker mode="isbn" onPick={(id) => router.push(entryHref(id))} />;
  if (raf === 'yok') return <IsbnEntry shelf={null} onShelf={(id) => router.replace(entryHref(id), { scroll: false })} />;
  if (!shelf) {
    if (status.phase !== 'ready' || !shelves.size) return <p className="px-4 py-10 text-center t-ui text-ink-2">Raflar yükleniyor…</p>;
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <EmptyState
          page
          title="Bu raf bulunamadı"
          action={
            <>
              <ButtonLink href={entryHref('sec')}>Raf seç</ButtonLink>
              <ButtonLink href={entryHref('yok')} variant="secondary">
                Rafsız devam et
              </ButtonLink>
            </>
          }
        >
          Silinmiş olabilir.
        </EmptyState>
      </div>
    );
  }
  return <IsbnEntry shelf={shelf} onShelf={(id) => router.replace(entryHref(id), { scroll: false })} />;
}
