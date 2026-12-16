'use client';
// Etiket ekle/çıkar (toplu). Etiketler serbest metin (K-15 önerisi: yeni `tags` alanı).
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { booksStore, useBooks } from '@/lib/books/store';
import { setTags } from '@/lib/books/mutations';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { collator } from '@/lib/search/sort';
import { keyOf } from '@/lib/search/facets';
import { formatNumber } from '@/lib/format/number';

export function useAllTags() {
  const books = useBooks();
  return useMemo(() => {
    const m = new Map<string, { label: string; count: number }>();
    for (const b of books) for (const t of b.tags) {
      const k = keyOf(t);
      const e = m.get(k) ?? { label: t, count: 0 };
      e.count++;
      m.set(k, e);
    }
    return [...m.values()].sort((a, b) => b.count - a.count || collator.compare(a.label, b.label));
  }, [books]);
}

export function TagsDialog({ ids, open, onOpenChange, onDone }: { ids: string[]; open: boolean; onOpenChange: (o: boolean) => void; onDone?: () => void }) {
  const all = useAllTags();
  const [add, setAdd] = useState<string[]>([]);
  const [remove, setRemove] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const present = useMemo(() => {
    const m = new Map<string, { label: string; count: number }>();
    for (const id of ids) for (const t of booksStore.get(id)?.tags ?? []) {
      const k = keyOf(t);
      const e = m.get(k) ?? { label: t, count: 0 };
      e.count++;
      m.set(k, e);
    }
    return [...m.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, open]);

  const commitText = () => {
    const t = text.trim().replace(/^#/, '');
    if (t && !add.some((a) => keyOf(a) === keyOf(t))) setAdd([...add, t]);
    setText('');
  };

  async function save() {
    commitText();
    setBusy(true);
    try {
      const rm = new Set(remove.map(keyOf));
      const changes = ids.flatMap((id) => {
        const b = booksStore.get(id);
        if (!b) return [];
        const keep = b.tags.filter((t) => !rm.has(keyOf(t)));
        const extra = add.filter((a) => !keep.some((k) => keyOf(k) === keyOf(a)));
        const next = [...keep, ...extra];
        return JSON.stringify(next) === JSON.stringify(b.tags) ? [] : [{ id, tags: next }];
      });
      const r = changes.length ? await setTags(changes) : undefined;
      toast.success(changes.length ? `${formatNumber(changes.length)} kitabın etiketleri güncellendi.${syncNote(r)}` : 'Değişiklik yok.');
      onOpenChange(false);
      setAdd([]);
      setRemove([]);
      onDone?.();
    } catch (e) {
      toast.error(writeErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const suggestions = all.filter((t) => !add.some((a) => keyOf(a) === keyOf(t.label)) && (!text || keyOf(t.label).includes(keyOf(text)))).slice(0, 12);

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={ids.length > 1 ? `${formatNumber(ids.length)} kitaba etiket` : 'Etiketler'}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button onClick={save} loading={busy} disabled={!add.length && !remove.length && !text.trim()}>
            Kaydet
          </Button>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        {present.length ? (
          <div>
            <p className="t-eyebrow mb-2 text-muted">Mevcut</p>
            <div className="flex flex-wrap gap-2">
              {present.map((t) => {
                const removed = remove.some((r) => keyOf(r) === keyOf(t.label));
                return (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setRemove(removed ? remove.filter((r) => keyOf(r) !== keyOf(t.label)) : [...remove, t.label])}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-s border px-3 text-sm ${removed ? 'border-coral text-coral line-through' : 'border-line-strong text-ink'}`}
                  >
                    #{t.label}
                    {ids.length > 1 ? <span className="text-xs text-muted">{t.count}</span> : null}
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        <div>
          <p className="t-eyebrow mb-2 text-muted">Ekle</p>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                commitText();
              }
            }}
            placeholder="Yeni etiket, Enter ile ekle"
            aria-label="Yeni etiket"
            enterKeyHint="done"
          />
          {add.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {add.map((a) => (
                <button key={a} type="button" onClick={() => setAdd(add.filter((x) => x !== a))} className="inline-flex min-h-9 items-center gap-1.5 rounded-s border border-gold bg-gold/15 px-3 text-sm text-ink">
                  #{a} <X className="h-3.5 w-3.5" aria-hidden />
                  <span className="sr-only">kaldır</span>
                </button>
              ))}
            </div>
          ) : null}
          {suggestions.length ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {suggestions.map((t) => (
                <button key={t.label} type="button" onClick={() => setAdd([...add, t.label])} className="min-h-9 rounded-s px-2 text-sm text-ink-2 hover:bg-card hover:text-ink">
                  #{t.label} <span className="text-xs text-muted">{t.count}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </ResponsiveDialog>
  );
}
