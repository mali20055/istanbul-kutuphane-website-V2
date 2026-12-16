'use client';
// Rafa ata (tek kitap veya toplu). Raf tanımlı değilse Mekân sayfasına davet.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { useHalls, useShelves } from '@/lib/books/store';
import { assignShelf } from '@/lib/books/mutations';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

export function AssignShelfDialog({ ids, open, onOpenChange, current, onDone }: { ids: string[]; open: boolean; onOpenChange: (o: boolean) => void; current?: string; onDone?: () => void }) {
  const halls = useHalls();
  const shelves = useShelves();
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const picked = choice ?? current ?? '';
  const grouped = useMemo(() => {
    const out = halls.map((h) => ({ hall: h, shelves: shelves.filter((s) => s.hallId === h.id) }));
    const orphan = shelves.filter((s) => !halls.some((h) => h.id === s.hallId));
    if (orphan.length) out.push({ hall: { id: '_', name: 'Salonsuz raflar', floor: '', description: '', color: null, order: 1e9, updatedAt: null, plan: '' }, shelves: orphan });
    // Çok raf varsa kodla süz: "a1" → A1-1, A1-2 …; "a1-1" → A1-1 ve A1-1/2.
    const needle = q.replace(/\s+/g, '').toLocaleUpperCase('tr-TR');
    const match = (code: string) => !needle || code.replace(/\s+/g, '').toLocaleUpperCase('tr-TR').startsWith(needle);
    return out.map((g) => ({ ...g, shelves: g.shelves.filter((s) => match(s.code) || s.id === picked) })).filter((g) => g.shelves.length);
  }, [halls, shelves, q, picked]);

  async function save() {
    setBusy(true);
    try {
      const r = await assignShelf(ids, picked);
      const code = shelves.find((s) => s.id === picked)?.code;
      toast.success((picked ? `${formatNumber(ids.length)} kitap ${code} rafına atandı.` : 'Raf bağı kaldırıldı.') + syncNote(r));
      onOpenChange(false);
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
        if (!o) {
          setChoice(null);
          setQ('');
        }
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
          {shelves.length > 24 ? (
            <label className="sticky top-0 z-10 block bg-raised pb-1">
              <span className="sr-only">Raf kodu ara</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Raf kodu: A1, A1-6, C3…"
                inputMode="text"
                autoCapitalize="characters"
                className="h-12 w-full rounded-m border border-input bg-card px-3 font-sans text-[16px] font-bold uppercase tabular-nums text-ink outline-none placeholder:font-normal placeholder:normal-case placeholder:text-muted focus:border-gold"
              />
            </label>
          ) : null}
          {q && !grouped.length ? <p className="py-3 text-center text-[15px] text-ink-2">“{q}” ile başlayan raf yok.</p> : null}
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
