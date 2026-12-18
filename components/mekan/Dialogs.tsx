'use client';
// Raf formu (PRODUCT.md §5.7). Raflar 3D planda oluşturulur (K-58); burada kodu, etiketi ve notu düzenlenir.
// Kitaplıkta tek salon var: salon sorulmaz, rafın salonu değişmez.
import { useState } from 'react';
import { toast } from 'sonner';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { saveShelf } from '@/lib/shelves/mutations';
import type { Shelf } from '@/lib/shelves/schema';
import { useShelves } from '@/lib/books/store';
import { fold } from '@/lib/search/fold';

export function ShelfDialog({ shelf, open, onOpenChange }: { shelf: Shelf; open: boolean; onOpenChange: (o: boolean) => void }) {
  const shelves = useShelves();
  const [code, setCode] = useState(shelf.code);
  const [label, setLabel] = useState(shelf.label);
  const [note, setNote] = useState(shelf.note);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const clash = code.trim() && shelves.some((s) => s.id !== shelf.id && fold(s.code) === fold(code.trim()));
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Raf ${shelf.code}`}
      description="Kodu değiştirsen de kitaplar bu rafa bağlı kalır."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              if (!code.trim()) return setErr('Rafa bir kod ver (ör. A-03).');
              setBusy(true);
              try {
                await saveShelf(shelf.id, { code: code.trim().toLocaleUpperCase('tr-TR'), hallId: shelf.hallId, label: label.trim(), note: note.trim() });
                toast.success('Raf güncellendi.');
                onOpenChange(false);
              } catch {
                toast.error('Kaydedilemedi. Bağlantını kontrol edip tekrar dene.');
              } finally {
                setBusy(false);
              }
            }}
          >
            Kaydet
          </Button>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        <Field label="Raf kodu" required error={err ?? undefined} hint={clash ? 'Bu kodla başka bir raf var; yine de kaydedebilirsin.' : 'Kitap sırtına ya da rafa yazdığın kod.'} htmlFor="s-code">
          <Input id="s-code" value={code} onChange={(e) => (setCode(e.target.value), setErr(null))} placeholder="A-03" autoFocus autoCapitalize="characters" enterKeyHint="next" />
        </Field>
        <Field label="Etiket" hint="İsteğe bağlı: ör. “Osmanlı tarihi”" htmlFor="s-label">
          <Input id="s-label" value={label} onChange={(e) => setLabel(e.target.value)} enterKeyHint="next" />
        </Field>
        <Field label="Not" htmlFor="s-note">
          <Textarea id="s-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
        </Field>
      </div>
    </ResponsiveDialog>
  );
}
