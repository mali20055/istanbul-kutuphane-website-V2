'use client';
// Çoklu seçim çubuğu (PRODUCT.md §5.3): sayı · Rafa ata · Etiket ekle · Koleksiyon · Dışa aktar · Çöp kutusuna taşı.
import { useState } from 'react';
import { Download, Library, Tag, Trash2, X, Layers } from 'lucide-react';
import { booksStore, shelvesStore } from '@/lib/books/store';
import { download, stamp, toCsv } from '@/lib/export';
import { trashWithUndo } from '@/lib/books/trash-actions';
import { formatNumber } from '@/lib/format/number';
import { AssignShelfDialog } from '@/components/library/AssignShelfDialog';
import { TagsDialog } from '@/components/library/TagsDialog';
import { CollectionDialog } from '@/components/library/CollectionDialog';
import { ConfirmDialog } from '@/components/ui/Dialog';
import type { Book } from '@/lib/books/schema';

export function SelectionBar({ ids, onClear, onSelectAll, allCount }: { ids: string[]; onClear: () => void; onSelectAll: () => void; allCount: number }) {
  const [dlg, setDlg] = useState<'shelf' | 'tags' | 'coll' | 'trash' | null>(null);
  const [busy, setBusy] = useState(false);
  if (!ids.length) return null;
  const act = 'flex min-h-11 min-w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-m px-1.5 text-[11px] font-medium text-ink-2 hover:bg-card hover:text-ink sm:flex-row sm:gap-2 sm:px-3 sm:text-sm';
  return (
    <>
      <div className="anim-rise fixed inset-x-2 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-3xl items-center gap-1 rounded-l border border-gold/50 bg-raised p-1.5 shadow-lift lg:bottom-6">
        <button type="button" onClick={onClear} aria-label="Seçimi kaldır" className="grid h-11 w-11 shrink-0 place-items-center rounded-m text-ink-2 hover:bg-card">
          <X className="h-5 w-5" aria-hidden />
        </button>
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate font-sans text-[15px] font-bold tabular text-ink" aria-live="polite">
            {formatNumber(ids.length)}
            <span className="sm:hidden"> seçili</span>
            <span className="max-sm:hidden"> kitap seçildi</span>
          </p>
          {ids.length < allCount ? (
            <button type="button" onClick={onSelectAll} className="whitespace-nowrap t-ui-s text-gold" aria-label={`Tümünü seç (${formatNumber(allCount)})`}>
              Tümünü seç<span className="max-sm:hidden"> ({formatNumber(allCount)})</span>
            </button>
          ) : null}
        </div>
        <div className="no-scrollbar flex shrink-0 overflow-x-auto max-sm:max-w-[68%]">
        <button type="button" className={act} onClick={() => setDlg('shelf')}>
          <Library className="h-5 w-5" aria-hidden /> Rafa ata
        </button>
        <button type="button" className={act} onClick={() => setDlg('tags')}>
          <Tag className="h-5 w-5" aria-hidden /> Etiket
        </button>
        <button type="button" className={act} onClick={() => setDlg('coll')}>
          <Layers className="h-5 w-5" aria-hidden /> Koleksiyon
        </button>
        <button
          type="button"
          className={act}
          onClick={() => {
            const books = ids.map((id) => booksStore.get(id)).filter((b): b is Book => !!b);
            download(`kitaplik-secim-${stamp()}.csv`, toCsv(books, shelvesStore.map()), 'text/csv;charset=utf-8');
          }}
        >
          <Download className="h-5 w-5" aria-hidden /> Dışa aktar
        </button>
        <button type="button" className={`${act} hover:text-coral`} onClick={() => setDlg('trash')}>
          <Trash2 className="h-5 w-5" aria-hidden /> Sil
        </button>
        </div>
      </div>
      <AssignShelfDialog ids={ids} open={dlg === 'shelf'} onOpenChange={(o) => setDlg(o ? 'shelf' : null)} onDone={onClear} />
      <CollectionDialog ids={ids} open={dlg === 'coll'} onOpenChange={(o) => setDlg(o ? 'coll' : null)} onDone={onClear} />
      <TagsDialog ids={ids} open={dlg === 'tags'} onOpenChange={(o) => setDlg(o ? 'tags' : null)} onDone={onClear} />
      <ConfirmDialog
        open={dlg === 'trash'}
        onOpenChange={(o) => setDlg(o ? 'trash' : null)}
        title={`${formatNumber(ids.length)} kitap çöp kutusuna taşınsın mı?`}
        description="Sonradan geri alabilirsin. Ayarlar → Çöp kutusu."
        confirmLabel="Çöp kutusuna taşı"
        danger
        busy={busy}
        onConfirm={async () => {
          setBusy(true);
          const ok = await trashWithUndo(ids);
          setBusy(false);
          setDlg(null);
          if (ok) onClear();
        }}
      />
    </>
  );
}
