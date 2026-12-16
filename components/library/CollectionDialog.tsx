'use client';
// Toplu koleksiyon değişikliği (K-28): seçili kitapları başka bir koleksiyona taşır. Yalnız `collection` yazılır.
import { useState } from 'react';
import { toast } from 'sonner';
import { setCollection } from '@/lib/books/mutations';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { booksStore } from '@/lib/books/store';
import { collectionName } from '@/lib/books/collections';
import { formatNumber } from '@/lib/format/number';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { CollectionPicker } from './CollectionPicker';

export function CollectionDialog({ ids, open, onOpenChange, onDone }: { ids: string[]; open: boolean; onOpenChange: (o: boolean) => void; onDone?: () => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Hepsi aynı koleksiyondaysa o seçili başlar.
  const current = new Set(ids.map((id) => booksStore.get(id)?.collection).filter(Boolean));
  const start = current.size === 1 ? [...current][0]! : '';
  const picked = choice ?? start;
  const moving = ids.filter((id) => booksStore.get(id)?.collection !== picked);

  async function save() {
    setBusy(true);
    try {
      const r = await setCollection(moving, picked);
      toast.success(`${formatNumber(moving.length)} kitap ${collectionName(picked)} koleksiyonuna taşındı.${syncNote(r)}`);
      onOpenChange(false);
      setChoice(null);
      onDone?.();
    } catch (e) {
      toast.error(writeErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setChoice(null);
      }}
      title={ids.length > 1 ? `${formatNumber(ids.length)} kitabın koleksiyonu` : 'Koleksiyon'}
      description="Her kitap tek bir koleksiyonda durur. Envanter koleksiyonları ayrı gösterir."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button onClick={save} loading={busy} disabled={!picked || !moving.length}>
            {moving.length && picked ? `${formatNumber(moving.length)} kitabı taşı` : 'Kaydet'}
          </Button>
        </>
      }
    >
      <div className="pb-2">
        <CollectionPicker value={picked} onChange={setChoice} />
      </div>
    </ResponsiveDialog>
  );
}
