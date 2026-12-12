'use client';
// Salon ve raf formları (PRODUCT.md §5.7).
import { useState } from 'react';
import { toast } from 'sonner';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { addShelves, saveHall, saveShelf } from '@/lib/shelves/mutations';
import { MAX_BULK_SHELVES, shelfCodes } from '@/lib/shelves/codes';
import { formatNumber } from '@/lib/format/number';
import type { Hall, Shelf } from '@/lib/shelves/schema';
import { useHalls, useShelves } from '@/lib/books/store';
import { fold } from '@/lib/search/fold';
import { cn } from '@/lib/utils';

export const HALL_COLORS = ['#d9ae48', '#6fa3d6', '#4db6a6', '#e0705f', '#b07cc6', '#8fae5a', '#c98b4a', '#9aa3ad'];

export function HallDialog({ hall, open, onOpenChange }: { hall: Hall | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [name, setName] = useState(hall?.name ?? '');
  const [floor, setFloor] = useState(hall?.floor ?? '');
  const [description, setDescription] = useState(hall?.description ?? '');
  const [color, setColor] = useState<string | null>(hall?.color ?? HALL_COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={hall ? 'Salonu düzenle' : 'Yeni salon'}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              if (!name.trim()) return setErr('Salona bir ad ver.');
              setBusy(true);
              try {
                await saveHall(hall?.id ?? null, { name: name.trim(), floor: floor.trim(), description: description.trim(), color });
                toast.success(hall ? 'Salon güncellendi.' : 'Salon eklendi.');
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
        <Field label="Salon adı" required error={err ?? undefined} htmlFor="h-name">
          <Input id="h-name" value={name} onChange={(e) => (setName(e.target.value), setErr(null))} placeholder="ör. Çalışma odası" autoFocus enterKeyHint="next" />
        </Field>
        <Field label="Kat / yer" htmlFor="h-floor">
          <Input id="h-floor" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="ör. Zemin kat" enterKeyHint="next" />
        </Field>
        <Field label="Açıklama" htmlFor="h-desc">
          <Textarea id="h-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </Field>
        <fieldset>
          <legend className="t-ui-s mb-2 text-ink-2">Renk</legend>
          <div className="flex flex-wrap gap-2">
            {HALL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Renk ${c}`}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className={cn('h-11 w-11 rounded-full border-2', color === c ? 'border-ink' : 'border-transparent')}
                style={{ background: c }}
              />
            ))}
          </div>
        </fieldset>
      </div>
    </ResponsiveDialog>
  );
}

export function ShelfDialog({ shelf, hallId, open, onOpenChange }: { shelf: Shelf | null; hallId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const halls = useHalls();
  const shelves = useShelves();
  const [code, setCode] = useState(shelf?.code ?? '');
  const [hall, setHall] = useState(shelf?.hallId ?? hallId);
  const [label, setLabel] = useState(shelf?.label ?? '');
  const [note, setNote] = useState(shelf?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const clash = code.trim() && shelves.some((s) => s.id !== shelf?.id && fold(s.code) === fold(code.trim()));
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={shelf ? `Raf ${shelf.code}` : 'Yeni raf'}
      description={shelf ? 'Kodu değiştirsen de kitaplar bu rafa bağlı kalır.' : undefined}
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
                await saveShelf(shelf?.id ?? null, { code: code.trim().toLocaleUpperCase('tr-TR'), hallId: hall, label: label.trim(), note: note.trim() });
                toast.success(shelf ? 'Raf güncellendi.' : 'Raf eklendi.');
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
        {halls.length > 1 || !halls.some((h) => h.id === hall) ? (
          <Field label="Salon" htmlFor="s-hall">
            <select id="s-hall" value={hall} onChange={(e) => setHall(e.target.value)} className="h-12 w-full appearance-none rounded-s border border-input bg-card px-3 text-ink md:h-11">
              {halls.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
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

/** Rafları tek seferde ekler: önek + numara aralığı (A-01 … A-20). Var olan kodlar atlanır. */
export function BulkShelfDialog({ hallId, open, onOpenChange }: { hallId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const shelves = useShelves();
  const [prefix, setPrefix] = useState('A');
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('10');
  const [busy, setBusy] = useState(false);
  const a = Number(from);
  const b = Number(to);
  const tooMany = Number.isInteger(a) && Number.isInteger(b) && b - a + 1 > MAX_BULK_SHELVES;
  const all = shelfCodes(prefix, a, b);
  const taken = new Set(shelves.map((s) => fold(s.code)));
  const codes = all.filter((c) => !taken.has(fold(c)));
  const skipped = all.length - codes.length;
  const preview = codes.length <= 4 ? codes.join(', ') : `${codes.slice(0, 3).join(', ')} … ${codes[codes.length - 1]}`;
  const num = 'h-12 w-full rounded-s border border-input bg-card px-3 text-ink tabular md:h-11';

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Rafları ekle"
      description="Raflara verdiğin numaraları tek seferde ekle. Sonra istediğin rafa ayrıca etiket verebilirsin."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button
            loading={busy}
            disabled={!codes.length}
            onClick={async () => {
              setBusy(true);
              try {
                await addShelves(hallId, codes);
                toast.success(`${formatNumber(codes.length)} raf eklendi.`);
                onOpenChange(false);
              } catch {
                toast.error('Kaydedilemedi. Bağlantını kontrol edip tekrar dene.');
              } finally {
                setBusy(false);
              }
            }}
          >
            {codes.length ? `${formatNumber(codes.length)} raf ekle` : 'Raf ekle'}
          </Button>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        <Field label="Harf ya da önek" hint="İsteğe bağlı. Boş bırakırsan raflar yalnız numarayla adlanır: 1, 2, 3…" htmlFor="b-prefix">
          <Input id="b-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="A" autoCapitalize="characters" enterKeyHint="next" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="İlk numara" htmlFor="b-from">
            <input id="b-from" type="number" inputMode="numeric" min={0} value={from} onChange={(e) => setFrom(e.target.value)} className={num} />
          </Field>
          <Field label="Son numara" htmlFor="b-to">
            <input id="b-to" type="number" inputMode="numeric" min={0} value={to} onChange={(e) => setTo(e.target.value)} className={num} />
          </Field>
        </div>
        <div className="rounded-m border border-line bg-card px-3 py-2.5 t-ui-s text-ink-2" aria-live="polite">
          {tooMany ? (
            <span className="text-coral">Bir seferde en çok {formatNumber(MAX_BULK_SHELVES)} raf eklenebilir.</span>
          ) : codes.length ? (
            <>
              <span className="font-bold text-ink lining-nums">{preview}</span>
              {skipped ? <span className="block">{formatNumber(skipped)} kod zaten var, atlanacak.</span> : null}
            </>
          ) : all.length ? (
            'Bu kodların hepsi zaten var.'
          ) : (
            'İlk ve son numarayı yaz.'
          )}
        </div>
      </div>
    </ResponsiveDialog>
  );
}
