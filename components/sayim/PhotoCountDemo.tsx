'use client';
// /panel/sayim/fotograf/demo (K-53): fotoğrafla raf sayımını evdeki kitaplarla denemek.
// Ekran gerçek sayımın kendisi (PhotoCount); farkı: kayıt kütüphaneye değil, bu cihazdaki deneme listesine gider.
// Künyeler gerçekten okunur (yapay zekâ); eşleştirme deneme listesi + (açıksa) katalog ile, katalog yalnız okunur.
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useBooks, useSyncStatus } from '@/lib/books/store';
import { fullTitle } from '@/lib/kunye/read';
import { formatIsbn } from '@/lib/isbn';
import { formatNumber } from '@/lib/format/number';
import type { PhotoItem } from '@/lib/sayim/photo-session';
import { chosenIsbn } from '@/lib/sayim/photo-review';
import {
  addDemoBook,
  DEMO_SHELF,
  demoBooks,
  demoIsbn,
  demoReset,
  demoSave,
  demoUndo,
  EMPTY_DEMO,
  loadDemo,
  removeDemoBook,
  storeDemo,
  type DemoBookInput,
  type DemoState,
} from '@/lib/sayim/photo-demo';
import { PhotoCount, type PhotoDemo } from './PhotoCount';
import { Button, IconButton } from '@/components/ui/Button';
import { ConfirmDialog, ResponsiveDialog } from '@/components/ui/Dialog';
import { describedBy, Field, Input } from '@/components/ui/Field';
import { useDisplay } from '@/components/book/Text';
import { cn } from '@/lib/utils';

type Draft = { title: string; author: string; publisher: string; year: string; isbn: string };
const EMPTY_DRAFT: Draft = { title: '', author: '', publisher: '', year: '', isbn: '' };

// ------------------------------------------------------------------ evdeki kitaplar

function HomeBooks({ state, onChange }: { state: DemoState; onChange: (fn: (s: DemoState) => DemoState) => void }) {
  const d = useDisplay();
  const books = useBooks();
  const status = useSyncStatus();
  const id = useId();
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  // Liste doluysa kapalı başlar: telefonda kamera ve kontrol listesi öne gelsin.
  const [open, setOpen] = useState(() => state.books.length === 0);
  const titleRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setDraft((x) => ({ ...x, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setError('Kitabın adını yaz.');
      titleRef.current?.focus();
      return;
    }
    onChange((s) => addDemoBook(s, draft, { source: 'elle' }).state);
    setDraft(EMPTY_DRAFT);
    setError(null);
    titleRef.current?.focus();
  };

  const n = state.books.length;
  return (
    <section aria-labelledby={`${id}-baslik`} className="flex flex-col gap-3 rounded-l border border-line bg-raised p-4">
      <h2 id={`${id}-baslik`}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? `${id}-icerik` : undefined}
          onClick={() => setOpen((o) => !o)}
          className="-my-2 flex min-h-11 w-full items-center gap-2 text-left"
        >
          <span className="flex-1 t-ui-s tracking-[.14em] text-gold uppercase">Evdeki kitapların</span>
          <span className="t-ui-s text-muted tabular-nums">
            {n ? `${formatNumber(n)} kitap` : 'Liste boş'}
            {!open && (state.catalog ? ' · katalogla da' : ' · yalnız liste')}
          </span>
          <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
      </h2>
      {open && (
        <div id={`${id}-icerik`} className="flex flex-col gap-3">
          <p className="t-ui-s text-ink-2">
            Katalogdaki kayıtlar gibi düşün: adını ve yazarını yaz, ISBN&apos;i boş bırak. Künyesini çekince bu kayıtla eşleşirse ISBN, denemede kaydedince buraya yazılır. Yazmasan da olur: eşleşmeyen kitabı künyeden listeye ekleyebilirsin.
          </p>

          <form onSubmit={submit} className="grid grid-cols-6 gap-x-3 gap-y-2.5" noValidate>
            <Field label="Kitabın adı" required htmlFor={`${id}-ad`} error={error ?? undefined} className="col-span-6 md:col-span-3">
              <Input
                ref={titleRef}
                id={`${id}-ad`}
                value={draft.title}
                onChange={(e) => {
                  set('title')(e);
                  if (error) setError(null);
                }}
                autoComplete="off"
                enterKeyHint="next"
                aria-invalid={!!error}
                aria-describedby={error ? describedBy(`${id}-ad`) : undefined}
              />
            </Field>
            <Field label="Yazar" htmlFor={`${id}-yazar`} className="col-span-6 md:col-span-3">
              <Input id={`${id}-yazar`} value={draft.author} onChange={set('author')} autoComplete="off" enterKeyHint="next" />
            </Field>
            <Field label="Yayınevi" htmlFor={`${id}-yayinevi`} className="col-span-4 md:col-span-3">
              <Input id={`${id}-yayinevi`} value={draft.publisher} onChange={set('publisher')} autoComplete="off" enterKeyHint="next" />
            </Field>
            <Field label="Yıl" htmlFor={`${id}-yil`} className="col-span-2 md:col-span-1">
              <Input id={`${id}-yil`} value={draft.year} onChange={set('year')} inputMode="numeric" autoComplete="off" maxLength={4} enterKeyHint="done" />
            </Field>
            <div className="col-span-6 flex items-end md:col-span-2">
              <Button type="submit" variant="secondary" className="w-full" icon={<Plus className="h-4 w-4" aria-hidden />}>
                Listeye ekle
              </Button>
            </div>
          </form>

          {n > 0 && (
            <ul className="divide-y divide-line border-t border-line" aria-label="Evdeki kitaplar listesi">
              {state.books.map((b) => {
                const isbn = b.isbn || b.savedIsbn;
                const meta = [b.author && d.name(b.author), b.publisher && d.name(b.publisher), b.year].filter(Boolean).join(' · ');
                return (
                  <li key={b.id} className="flex items-start gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-serif text-[15px] leading-snug text-ink">{d.title(b.title)}</p>
                      <p className="truncate t-ui-s text-ink-2">{meta || <span className="text-muted">Yazarı yok</span>}</p>
                      {(b.pos != null || isbn || b.source === 'kunye') && (
                        <p className="mt-1 flex flex-wrap gap-1.5 t-ui-s tabular-nums">
                          {b.pos != null && <span className="rounded-xs bg-gold/15 px-1.5 py-px text-gold">Deneme rafı · {b.pos}. sıra</span>}
                          {isbn && (
                            <span className="rounded-xs bg-card px-1.5 py-px text-ink-2">
                              ISBN {formatIsbn(isbn)}
                              {b.savedIsbn && !b.isbn ? ' · künyeden yazıldı' : ''}
                            </span>
                          )}
                          {b.source === 'kunye' && <span className="rounded-xs bg-card px-1.5 py-px text-muted">künyeden eklendi</span>}
                        </p>
                      )}
                    </div>
                    <IconButton label={`${b.title} listeden silinsin`} size="s" onClick={() => onChange((s) => removeDemoBook(s, b.id))}>
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </IconButton>
                  </li>
                );
              })}
            </ul>
          )}

          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-m border border-line bg-card/50 px-3 py-2.5">
            <input
              type="checkbox"
              checked={state.catalog}
              onChange={(e) => {
                const on = e.target.checked;
                onChange((s) => ({ ...s, catalog: on }));
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--gold)]"
            />
            <span className="t-ui-s text-ink-2">
              <span className="text-ink">Katalogdaki kitaplarla da eşleştir</span>
              {' '}
              ({status.phase === 'ready' || books.length ? `${formatNumber(books.length)} kitap` : 'yükleniyor'}, yalnız okunur). Evdeki kitabın katalogda da varsa onunla eşleşir; katalog kaydına hiçbir şey yazılmaz.
            </span>
          </label>

          {n > 0 && (
            <Button variant="ghost" size="s" className="h-11 self-start" onClick={() => setConfirmClear(true)} icon={<Trash2 className="h-4 w-4" aria-hidden />}>
              Listeyi temizle
            </Button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Evdeki kitaplar listesi silinsin mi?"
        description="Yalnız bu cihazdaki deneme listesi silinir. Kütüphanendeki kitaplar etkilenmez."
        confirmLabel="Listeyi sil"
        onConfirm={() => {
          onChange((s) => ({ ...EMPTY_DEMO, catalog: s.catalog }));
          setConfirmClear(false);
        }}
      />
    </section>
  );
}

// ------------------------------------------------------------------ künyeden deneme listesine ekleme

function AddForm({ item, onAdd, onCancel }: { item: PhotoItem; onAdd: (input: DemoBookInput) => void; onCancel: () => void }) {
  const id = useId();
  const r = item.read;
  const [draft, setDraft] = useState<Draft>(() => ({
    title: r ? fullTitle(r) : '',
    author: r?.authors.join(', ') ?? '',
    publisher: r?.publisher ?? '',
    year: r?.year ? String(r.year) : '',
    // Barkod okunduysa ondan (K-55); farkta seçilmediyse boş
    isbn: chosenIsbn(item) ?? '',
  }));
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setDraft((x) => ({ ...x, [k]: e.target.value }));
  const isbnBad = !!draft.isbn.trim() && !demoIsbn(draft.isbn);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return setError('Kitabın adını yaz.');
    if (isbnBad) return;
    onAdd(draft);
  };

  return (
    <form id={`${id}-form`} onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <p className="t-ui-s text-ink-2">
        Gerçek sayımda burada kitap formu açılır, künyeden dolu gelir; kaydedince kitap rafa ve {item.pos}. sıraya konur. Denemede kitap yalnız bu cihazdaki listene eklenir.
      </p>
      <Field label="Kitabın adı" required htmlFor={`${id}-ad`} error={error ?? undefined} tag={r?.title ? 'künyeden' : undefined}>
        <Input
          id={`${id}-ad`}
          value={draft.title}
          onChange={(e) => {
            set('title')(e);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? describedBy(`${id}-ad`) : undefined}
          autoComplete="off"
        />
      </Field>
      <Field label="Yazar" htmlFor={`${id}-yazar`} tag={r?.authors.length ? 'künyeden' : undefined}>
        <Input id={`${id}-yazar`} value={draft.author} onChange={set('author')} autoComplete="off" />
      </Field>
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Field label="Yayınevi" htmlFor={`${id}-yayinevi`} tag={r?.publisher ? 'künyeden' : undefined}>
          <Input id={`${id}-yayinevi`} value={draft.publisher} onChange={set('publisher')} autoComplete="off" />
        </Field>
        <Field label="Yıl" htmlFor={`${id}-yil`}>
          <Input id={`${id}-yil`} value={draft.year} onChange={set('year')} inputMode="numeric" maxLength={4} autoComplete="off" />
        </Field>
      </div>
      <Field
        label="ISBN"
        htmlFor={`${id}-isbn`}
        tag={r?.isbns.length ? 'künyeden' : undefined}
        error={isbnBad ? 'Son hane tutmuyor; düzelt ya da sil.' : undefined}
        hint={r && r.isbns.length > 1 ? `Künyede ${r.isbns.length} ISBN var: ${r.isbns.map(formatIsbn).join(', ')}` : undefined}
      >
        <Input
          id={`${id}-isbn`}
          value={draft.isbn}
          onChange={set('isbn')}
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={isbnBad}
          aria-describedby={isbnBad || (r && r.isbns.length > 1) ? describedBy(`${id}-isbn`) : undefined}
        />
      </Field>
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Vazgeç
        </Button>
        <Button type="submit" icon={<Plus className="h-4 w-4" aria-hidden />}>
          Listeye ekle
        </Button>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ sayfa

export function PhotoCountDemo() {
  // Sayfa yalnız tarayıcıda çizilir (PhotoCount arama parametresi okur; Suspense istemciye bırakır).
  const [state, setState] = useState<DemoState>(() => (typeof window === 'undefined' ? EMPTY_DEMO : loadDemo()));
  const [adding, setAdding] = useState<{ it: PhotoItem; done: (id: string) => void } | null>(null);
  const warned = useRef(false);

  useEffect(() => {
    if (!storeDemo(state) && !warned.current) {
      warned.current = true;
      toast.error('Deneme listesi bu cihaza kaydedilemiyor (gizli pencere ya da dolu depolama). Sayfa kapanınca kaybolur.');
    }
  }, [state]);

  const list = state.books;
  const books = useMemo(() => demoBooks({ ...EMPTY_DEMO, books: list }), [list]);

  const demo: PhotoDemo = {
    state,
    books,
    save: (plan, ids) => setState(demoSave(state, plan, ids)),
    undo: () => setState((s) => demoUndo(s)),
    reset: () => setState((s) => demoReset(s)),
    requestAdd: (it, done) => setAdding({ it, done }),
    panel: <HomeBooks state={state} onChange={setState} />,
  };

  return (
    <>
      <PhotoCount shelf={DEMO_SHELF} demo={demo} />
      <ResponsiveDialog
        open={!!adding}
        onOpenChange={(o) => !o && setAdding(null)}
        title="Deneme listesine ekle"
        description={adding ? `${adding.it.pos}. sıradaki fotoğraf` : undefined}
        width="max-w-lg"
      >
        {adding && (
          <AddForm
            key={adding.it.id}
            item={adding.it}
            onCancel={() => setAdding(null)}
            onAdd={(input) => {
              const r = addDemoBook(state, input, { source: 'kunye', pos: adding.it.pos });
              if (!r.id) return;
              setState(r.state);
              adding.done(r.id);
              setAdding(null);
              toast.success('Deneme listesine eklendi ve deneme rafına kondu.');
            }}
          />
        )}
      </ResponsiveDialog>
    </>
  );
}
