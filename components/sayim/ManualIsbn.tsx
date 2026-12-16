'use client';
// ISBN'i elle yazma penceresi: barkod okunmayınca (raf sayımı, Sahaf modu). Sağlama hanesi burada denetlenir.
import { useState } from 'react';
import { checkIsbn, ISBN_REASON } from '@/lib/isbn';
import { Button } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';

export function ManualIsbn({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (isbn: string) => void }) {
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const submit = () => {
    const c = checkIsbn(v);
    if (!c.ok) {
      setErr(ISBN_REASON[c.reason]);
      return;
    }
    setV('');
    setErr(null);
    onSubmit(c.isbn);
  };
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="ISBN'i yaz"
      description="Barkod okunmuyorsa kitabın arkasındaki ya da künye sayfasındaki numarayı gir."
      footer={
        <Button className="w-full" onClick={submit}>
          Devam
        </Button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          aria-label="ISBN"
          aria-invalid={!!err}
          aria-describedby={err ? 'isbn-hata' : undefined}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setErr(null);
          }}
          placeholder="978…"
          className="h-12 w-full rounded-m border border-input bg-raised px-3 text-[18px] tracking-wider text-ink tabular-nums focus:border-gold focus:outline-none"
        />
        {err && (
          <p id="isbn-hata" className="mt-2 t-ui-s text-coral">
            {err}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  );
}
