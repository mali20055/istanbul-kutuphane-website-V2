'use client';
// Rafa ata (tek kitap veya toplu). Raf tanımlı değilse Mekân sayfasına davet.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { useHalls, useShelves } from '@/lib/books/store';
import { assignShelf } from '@/lib/books/mutations';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

export function AssignShelfDialog({ ids, open, onOpenChange, current, onDone }: { ids: string[]; open: boolean; onOpenChange: (o: boolean) => void; current?: string; onDone?: () => void }) {
  const halls = useHalls();
  const shelves = useShelves();
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const picked = choice ?? current ?? '';
  const grouped = useMemo(() => {
    const out = halls.map((h) => ({ hall: h, shelves: shelves.filter((s) => s.hallId === h.id) }));
    const orphan = shelves.filter((s) => !halls.some((h) => h.id === s.hallId));
    if (orphan.length) out.push({ hall: { id: '_', name: 'Salonsuz raflar', floor: '', description: '', color: null, order: 1e9, updatedAt: null, plan: '' }, shelves: orphan });
    return out.filter((g) => g.shelves.length);
  }, [halls, shelves]);

  async function save() {
    setBusy(true);
    try {
      await assignShelf(ids, picked);
      const code = shelves.find((s) => s.id === picked)?.code;
      toast.success(picked ? `${formatNumber(ids.length)} kitap ${code} rafına atandı.` : 'Raf bağı kaldırıldı.');
      onOpenChange(false);
      onDone?.();
    } catch {
      toast.error('Kaydedilemedi. Bağlantını kontrol edip tekrar dene.');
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
      title={ids.length > 1 ? `${formatNumber(ids.length)} kitabı rafa ata` : 'Rafa ata'}
      footer={
        shelves.length ? (
          <>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button onClick={save} loading={busy} disabled={picked === (current ?? '') && ids.length === 1}>
              Kaydet
            </Button>
          </>
        ) : undefined
      }
    >
      {!shelves.length ? (
        <div className="pb-4 text-[15px] text-ink-2">
          <p>Henüz salon ve raf tanımlamadın.</p>
          <Link href="/mekan" className="mt-3 inline-flex min-h-11 items-center font-bold text-gold">
            Salon ve rafları tanımla →
          </Link>
        </div>
      ) : (
        <div className="space-y-4 pb-2">
          {grouped.map((g) => (
            <div key={g.hall.id}>
              <p className="t-eyebrow mb-2 text-muted">{g.hall.name}</p>
              <div className="flex flex-wrap gap-2">
                {g.shelves.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={picked === s.id}
                    onClick={() => setChoice(s.id)}
                    className={cn(
                      'min-h-11 min-w-16 rounded-s border px-3 font-sans font-bold tabular',
                      picked === s.id ? 'border-gold bg-gold text-on-gold' : 'border-line-strong text-ink hover:border-gold',
                    )}
                  >
                    {s.code}
                    {s.label ? <span className="ml-1.5 font-normal opacity-75">{s.label}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {current || ids.length > 1 ? (
            <button type="button" aria-pressed={picked === ''} onClick={() => setChoice('')} className={cn('min-h-11 rounded-s px-2 t-ui-s', picked === '' ? 'font-bold text-coral' : 'text-ink-2')}>
              Raf bağını kaldır
            </button>
          ) : null}
        </div>
      )}
    </ResponsiveDialog>
  );
}
