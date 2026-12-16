'use client';
// Aranan kitap ekleme / düzenleme penceresi (Ö2). Sahaf modunda okutulan kitabın künyesiyle dolu açılabilir.
import { useState } from 'react';
import { toast } from 'sonner';
import { checkIsbn, ISBN_REASON } from '@/lib/isbn';
import { Field, Input, Textarea, describedBy } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { addWish, updateWish } from '@/lib/wishlist/mutations';
import { EMPTY_WISH, type WishInput } from '@/lib/wishlist/schema';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';

type Draft = { title: string; author: string; publisher: string; year: string; isbn: string; note: string };

const toDraft = (w: Partial<WishInput>): Draft => ({
  title: w.title ?? '',
  author: w.author ?? '',
  publisher: w.publisher ?? '',
  year: w.year ? String(w.year) : '',
  isbn: w.isbn ?? '',
  note: w.note ?? '',
});

const THIS_YEAR = new Date().getFullYear();

function validate(d: Draft): { errors: Partial<Record<keyof Draft, string>>; input: WishInput | null } {
  const errors: Partial<Record<keyof Draft, string>> = {};
  if (!d.title.trim()) errors.title = 'Kitabın adını yaz.';
  let year: number | null = null;
  if (d.year.trim()) {
    const n = Number(d.year.trim());
    if (!Number.isInteger(n) || n < 1000 || n > THIS_YEAR + 1) errors.year = `Yıl 1000 ile ${THIS_YEAR + 1} arasında olmalı.`;
    else year = n;
  }
  let isbn = '';
  if (d.isbn.trim()) {
    const c = checkIsbn(d.isbn);
    if (!c.ok) errors.isbn = ISBN_REASON[c.reason];
    else isbn = c.isbn;
  }
  if (Object.keys(errors).length) return { errors, input: null };
  return { errors, input: { title: d.title, author: d.author, publisher: d.publisher, year, isbn, note: d.note } };
}

/** `edit` verilirse düzenler; verilmezse `seed` ile dolu yeni kayıt açar. */
export function WishDialog({
  open,
  onOpenChange,
  edit,
  seed,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  edit?: { id: string; input: WishInput } | null;
  seed?: Partial<WishInput>;
  onSaved?: (id: string) => void;
}) {
  // Her açılışta taslak yeniden kurulur (açılış sayısı içeriğin anahtarı). İçerik kapanırken de çizili kalır:
  // alt sayfa aşağı kayarken boşalmasın.
  const [session, setSession] = useState({ open, n: 0 });
  if (session.open !== open) setSession({ open, n: open ? session.n + 1 : session.n });
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={edit ? 'Aranan kitabı düzenle' : 'Aranan listesine ekle'}
      description={edit ? undefined : 'Almak istediğin kitap. Sahaf modunda okutunca ya da Bul’da adını yazınca “Aradığın kitap” diye öne çıkar.'}
    >
      <WishFormBody
        key={session.n}
        edit={edit}
        seed={seed}
        onDone={(id) => {
          onOpenChange(false);
          if (id) onSaved?.(id);
        }}
      />
    </ResponsiveDialog>
  );
}

function WishFormBody({ edit, seed, onDone }: { edit?: { id: string; input: WishInput } | null; seed?: Partial<WishInput>; onDone: (id: string | null) => void }) {
  const [d, setD] = useState<Draft>(() => toDraft(edit?.input ?? { ...EMPTY_WISH, ...seed }));
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => {
    setD((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const submit = async () => {
    const v = validate(d);
    setErrors(v.errors);
    if (!v.input) return;
    setBusy(true);
    try {
      if (edit) {
        const r = await updateWish(edit.id, v.input);
        toast.success(`Kaydedildi.${syncNote(r)}`);
        onDone(edit.id);
      } else {
        const r = await addWish(v.input);
        toast.success(`Aranan listesine eklendi.${syncNote(r)}`);
        onDone(r.id);
      }
    } catch (e) {
      toast.error(writeErrorMessage(e));
      setBusy(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-4"
    >
      <Field label="Ad" required htmlFor="w-title" error={errors.title}>
        <Input id="w-title" value={d.title} onChange={set('title')} autoComplete="off" aria-invalid={!!errors.title} aria-describedby={errors.title ? describedBy('w-title') : undefined} />
      </Field>
      <Field label="Yazar" htmlFor="w-author">
        <Input id="w-author" value={d.author} onChange={set('author')} autoComplete="off" />
      </Field>
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
        <Field label="Yayınevi" htmlFor="w-pub">
          <Input id="w-pub" value={d.publisher} onChange={set('publisher')} autoComplete="off" />
        </Field>
        <Field label="Yıl" htmlFor="w-year" error={errors.year}>
          <Input id="w-year" value={d.year} onChange={set('year')} inputMode="numeric" autoComplete="off" className="tabular-nums" aria-invalid={!!errors.year} aria-describedby={errors.year ? describedBy('w-year') : undefined} />
        </Field>
      </div>
      <Field label="ISBN" htmlFor="w-isbn" error={errors.isbn} hint="Varsa: sahafta barkodla birebir tanınır.">
        <Input id="w-isbn" value={d.isbn} onChange={set('isbn')} inputMode="numeric" autoComplete="off" className="tabular-nums tracking-wide" aria-invalid={!!errors.isbn} aria-describedby={describedBy('w-isbn')} />
      </Field>
      <Field label="Not" htmlFor="w-note" hint="Hangi baskı, kimde görüldü, en çok ne kadar verilir…">
        <Textarea id="w-note" value={d.note} onChange={set('note')} rows={3} aria-describedby={describedBy('w-note')} />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={() => onDone(null)}>
          Vazgeç
        </Button>
        <Button type="submit" loading={busy}>
          {edit ? 'Kaydet' : 'Listeye ekle'}
        </Button>
      </div>
    </form>
  );
}
