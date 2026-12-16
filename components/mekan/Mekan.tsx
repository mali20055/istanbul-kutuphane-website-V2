'use client';
// Mekân & Raf Planı (PRODUCT.md §5.7): şematik salon blokları, her rafta kitap sayısı.
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowRight, ArrowUp, Pencil, Plus, ScanBarcode, Search, Trash2 } from 'lucide-react';
import { useBooks, useHalls, useShelves, useSyncStatus } from '@/lib/books/store';
import type { Book } from '@/lib/books/schema';
import type { Hall, Shelf } from '@/lib/shelves/schema';
import { deleteHall, deleteShelf, reorder } from '@/lib/shelves/mutations';
import { assignShelf } from '@/lib/books/mutations';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { getEngine } from '@/lib/search/index-store';
import { formatNumber } from '@/lib/format/number';
import { catalogHref } from '@/lib/catalog/url-state';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog, ResponsiveDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { BookRow } from '@/components/book/BookRow';
import { useDisplay } from '@/components/book/Text';
import { Cover } from '@/components/book/Cover';
import { BulkShelfDialog, HallDialog, ShelfDialog } from './Dialogs';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { cn } from '@/lib/utils';
import { DisplayText } from '@/components/ui/DisplayText';
import { spineColor } from '@/lib/books/color';
import type { CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { normCode, parsePlan, planCells } from '@/lib/plan/model';
import { usePlanFills } from '@/lib/plan/fills';
import type { Selection } from '@/components/plan/Plan3D';

function ShelfGlyph() {
  return (
    <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M8 74h104M8 44h104M8 14h104M8 14v60M112 14v60" />
      <path d="M16 44V22h6v22M24 44V26h5v18M31 44V20h7v24M40 44V28h4v16M60 74V52h6v22M68 74V50h8v24M78 74V56h5v18" />
    </svg>
  );
}

function AddBooksDialog({ shelf, open, onOpenChange }: { shelf: Shelf; open: boolean; onOpenChange: (o: boolean) => void }) {
  const books = useBooks();
  const d = useDisplay();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const results = useMemo(() => {
    if (!q.trim()) return [] as Book[];
    const map = new Map(books.map((b) => [b.id, b]));
    return getEngine()
      .search(q)
      .ids.slice(0, 60)
      .map((id) => map.get(id))
      .filter((b): b is Book => !!b && b.location !== shelf.id);
  }, [q, books, shelf.id]);
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Raf ${shelf.code}’e kitap ekle`}
      tall
      width="max-w-xl"
      footer={
        <Button
          disabled={!picked.size}
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await assignShelf([...picked], shelf.id);
              toast.success(`${formatNumber(picked.size)} kitap ${shelf.code} rafına atandı.${syncNote(r)}`);
              setPicked(new Set());
              setQ('');
              onOpenChange(false);
            } catch (e) {
              toast.error(writeErrorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          {picked.size ? `${formatNumber(picked.size)} kitabı rafa ata` : 'Kitap seç'}
        </Button>
      }
    >
      <div className="sticky top-0 z-10 bg-raised pb-2">
        <label className="flex h-12 items-center rounded-m border border-input bg-card focus-within:border-gold">
          <Search className="ml-3 h-5 w-5 text-muted" aria-hidden />
          <span className="sr-only">Kitap ara</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, yazar, yayınevi…" autoFocus className="h-full min-w-0 flex-1 bg-transparent px-3 text-ink outline-none placeholder:text-muted" />
        </label>
      </div>
      <ul className="pb-3">
        {results.map((b) => (
          <li key={b.id}>
            <label className={cn('flex min-h-16 cursor-pointer items-center gap-3 rounded-s px-2 hover:bg-card', picked.has(b.id) && 'bg-gold/10')}>
              <input
                type="checkbox"
                checked={picked.has(b.id)}
                onChange={() =>
                  setPicked((p) => {
                    const n = new Set(p);
                    if (n.has(b.id)) n.delete(b.id);
                    else n.add(b.id);
                    return n;
                  })
                }
                className="h-5 w-5 shrink-0 accent-[var(--gold)]"
              />
              <div className="w-9 shrink-0">
                <Cover book={b} />
              </div>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-serif text-[15px] text-ink">{d.title(b.title)}</span>
                <span className="block truncate t-ui-s text-muted">
                  {d.name(b.author)}
                  {b.location ? ' · başka rafta' : ''}
                </span>
              </span>
            </label>
          </li>
        ))}
        {q.trim() && !results.length ? <li className="py-6 text-center text-ink-2">Bu raflarda bulamadım.</li> : null}
      </ul>
    </ResponsiveDialog>
  );
}

function ShelfPanel({ shelf, books, open, onOpenChange, onEdit }: { shelf: Shelf | null; books: Book[]; open: boolean; onOpenChange: (o: boolean) => void; onEdit: () => void }) {
  const [adding, setAdding] = useState(false);
  const [del, setDel] = useState(false);
  const owner = useIsOwner();
  if (!shelf) return null;
  return (
    <>
      <ResponsiveDialog
        open={open}
        onOpenChange={onOpenChange}
        title={`Raf ${shelf.code}${shelf.label ? ` · ${shelf.label}` : ''}`}
        description={`${formatNumber(books.length)} kitap${shelf.note ? ` · ${shelf.note}` : ''}`}
        width="max-w-2xl"
        tall
        footer={
          owner ? (
          <>
            <Button variant="ghost" size="s" className="h-11 !flex-none" onClick={() => setDel(true)} icon={<Trash2 className="h-4 w-4" aria-hidden />}>
              <span className="sr-only md:not-sr-only">Sil</span>
            </Button>
            <Button variant="ghost" size="s" className="h-11 !flex-none" onClick={onEdit} icon={<Pencil className="h-4 w-4" aria-hidden />}>
              <span className="sr-only md:not-sr-only">Düzenle</span>
            </Button>
            <Button variant="secondary" size="s" className="h-11" onClick={() => setAdding(true)} icon={<Plus className="h-4 w-4" aria-hidden />}>
              Kitap ekle
            </Button>
          </>
          ) : undefined
        }
      >
        {books.length ? (
          <>
            <Link href={catalogHref({ koleksiyon: 'tumu', raf: shelf.id })} className="mb-2 inline-flex min-h-11 items-center gap-1 t-ui-s font-bold text-gold">
              Katalogda aç <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <ul>
              {books.map((b) => (
                <li key={b.id} className="border-b border-line">
                  <BookRow book={b} selecting={false} selected={false} onToggle={() => {}} onLongPress={() => {}} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="py-6 text-center text-[15px] text-ink-2">{owner ? 'Bu rafta henüz kitap yok. “Kitap ekle” ile arayıp seçebilirsin.' : 'Bu rafa henüz kitap yerleştirilmemiş.'}</p>
        )}
      </ResponsiveDialog>
      {owner ? <AddBooksDialog shelf={shelf} open={adding} onOpenChange={setAdding} /> : null}
      <ConfirmDialog
        open={del}
        onOpenChange={setDel}
        title={`Raf ${shelf.code} silinsin mi?`}
        description={books.length ? `Üzerindeki ${formatNumber(books.length)} kitabın raf bilgisi boşaltılır. Kitaplar silinmez.` : 'Raf boş.'}
        confirmLabel="Rafı sil"
        danger
        onConfirm={async () => {
          setDel(false);
          onOpenChange(false);
          try {
            await deleteShelf(shelf.id);
            toast.success('Raf silindi.');
          } catch {
            toast.error('Silinemedi.');
          }
        }}
      />
    </>
  );
}

/** Raftaki kitapların sırtları (ilk 24), kalınlık sayfa sayısından, renk kapaktan. */
function ShelfSpines({ books }: { books: Book[] }) {
  const shown = books.slice(0, 24);
  return (
    <span className="shelf-mini" aria-hidden>
      <span className="shelf-mini-row">
        {shown.length ? (
          shown.map((b) => {
            let h = 0;
            for (const c of b.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
            return <span key={b.id} className="shelf-mini-spine" style={{ height: `${70 + (h % 30)}%`, width: `${Math.round(Math.min(8, Math.max(3, 2.5 + (b.pages ?? 200) / 110)))}px`, background: b.coverColor ?? spineColor(b.id) }} />;
          })
        ) : (
          <span className="shelf-mini-empty">boş</span>
        )}
        {books.length > shown.length ? <span className="shelf-mini-more tabular">+{formatNumber(books.length - shown.length)}</span> : null}
      </span>
      <span className="shelf-mini-plank" />
    </span>
  );
}

const Plan3D = dynamic(() => import('@/components/plan/Plan3D').then((m) => m.Plan3D), {
  ssr: false,
  loading: () => <div className="skeleton h-full w-full rounded-l" aria-hidden />,
});

function findCell(cells: ReturnType<typeof planCells> | null, code: string | null): Selection {
  if (!code || !cells) return null;
  const c = normCode(code);
  for (const [pieceId, list] of cells) {
    const b = list.find((x) => x.code === c);
    if (b) return { pieceId, side: b.side, band: b.band, col: b.col, cell: b.cell, row: b.row };
  }
  return null;
}

/** Salonun 3D planı (K-30): göze dokununca o rafın kitapları açılır. */
function PlanSection({ hall, title, focusShelf, owner, onShelf }: { hall: Hall; title: string | null; focusShelf: string | null; owner: boolean; onShelf: (id: string) => void }) {
  const plan = useMemo(() => parsePlan(hall.plan), [hall.plan]);
  const { fills, shelfByCode } = usePlanFills();
  const shelves = useShelves();
  const cells = useMemo(() => (plan ? planCells(plan) : null), [plan]);
  const [picked, setPicked] = useState<Selection>(null);
  // Bağlantıyla gelen raf (?raf=…) planda işaretlenir.
  const focusCode = shelves.find((s) => s.id === focusShelf)?.code ?? null;
  const focused = useMemo(() => findCell(cells, focusCode), [cells, focusCode]);
  if (!plan || !plan.pieces.length) return null;
  return (
    <section className="mt-6" aria-label={title ? `${title} planı` : 'Kütüphane planı'}>
      {title || owner ? (
        <div className="mb-2 flex items-center gap-3">
          {title ? <h2 className="mr-auto font-display text-[22px] font-bold text-ink">{title}</h2> : <span className="mr-auto" />}
          {owner ? (
            <Link href="/panel/plan" className="inline-flex min-h-11 items-center gap-1.5 t-ui-s font-bold text-gold">
              <Pencil className="h-4 w-4" aria-hidden /> Planı düzenle
            </Link>
          ) : null}
        </div>
      ) : null}
      <Plan3D
        plan={plan}
        fills={fills}
        selection={picked ?? focused}
        className="h-[min(64vh,620px)] w-full"
        onPick={(pk) => {
          if (!pk?.box?.code) return setPicked(null);
          setPicked({ pieceId: pk.pieceId, side: pk.box.side, band: pk.box.band, col: pk.box.col, cell: pk.box.cell, row: pk.box.row });
          const shelf = shelfByCode.get(pk.box.code);
          if (shelf) onShelf(shelf.id);
          else toast(owner ? `${pk.box.code} henüz raf olarak tanımlı değil. Plan düzenleyicide “rafları plandan oluştur” ile eklenir.` : `${pk.box.code}: bu göze henüz kitap yerleştirilmemiş.`, { id: 'plan-pick' });
        }}
      />
      <p className="mt-2 t-ui-s text-muted">Bir göze dokun: o raftaki kitaplar açılır.</p>
    </section>
  );
}

export function Mekan() {
  const halls = useHalls();
  const shelves = useShelves();
  const books = useBooks();
  const status = useSyncStatus();
  const params = useSearchParams();
  const focusShelf = params.get('raf');
  const [hallDlg, setHallDlg] = useState<{ hall: Hall | null; n: number } | null>(null);
  const [shelfDlg, setShelfDlg] = useState<{ shelf: Shelf | null; hallId: string; n: number } | null>(null);
  const [panel, setPanel] = useState<string | null>(focusShelf);
  const [delHall, setDelHall] = useState<Hall | null>(null);
  const [bulk, setBulk] = useState<{ hallId: string; n: number } | null>(null);
  const owner = useIsOwner();
  // Tek salonlu kitaplıkta salon katmanı gizlenir: raflar doğrudan gösterilir.
  const single = halls.length === 1 ? halls[0] : null;
  const singleShelves = single ? shelves.filter((s) => s.hallId === single.id) : [];

  const byShelf = useMemo(() => {
    const m = new Map<string, Book[]>();
    for (const b of books) if (b.location) m.set(b.location, [...(m.get(b.location) ?? []), b]);
    // Sayılmış kitaplar raftaki sırasıyla (soldan sağa), sayılmamışlar sonda.
    for (const list of m.values()) list.sort((a, b) => (a.shelfPos ?? 1e9) - (b.shelfPos ?? 1e9));
    return m;
  }, [books]);
  const unassigned = books.filter((b) => !shelves.some((s) => s.id === b.location)).length;
  const orphanShelves = shelves.filter((s) => !halls.some((h) => h.id === s.hallId));
  const panelShelf = shelves.find((s) => s.id === panel) ?? null;

  const move = (list: { id: string }[], i: number, dir: -1 | 1, col: 'halls' | 'shelves') => {
    const ids = list.map((x) => x.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorder(col, ids).catch((e: unknown) => toast.error(writeErrorMessage(e)));
  };

  const shelfGrid = (h: Hall, hs: Shelf[], cls = 'p-4') => (
    <ul className={cn('grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3', cls)}>
      {hs.map((s, si) => {
        const n = byShelf.get(s.id)?.length ?? 0;
        return (
          <li key={s.id} className="group relative" style={{ '--i': si } as CSSProperties}>
            <button
              type="button"
              onClick={() => setPanel(s.id)}
              className={cn(
                'lamp-tile flex h-full min-h-32 w-full flex-col rounded-m border bg-card p-3 text-left transition-colors hover:border-gold/70',
                focusShelf === s.id ? 'border-gold glow-gold' : 'border-line-strong',
              )}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-display text-[24px] font-bold leading-none tabular text-ink">{s.code}</span>
                <span className="t-ui-s tabular text-muted">{formatNumber(n)}</span>
              </span>
              {s.label ? <span className="mt-0.5 line-clamp-1 t-ui-s text-ink-2">{s.label}</span> : null}
              <ShelfSpines books={byShelf.get(s.id) ?? []} />
            </button>
            {owner ? (
            <div className="absolute right-1 top-1 hidden gap-0.5 group-hover:flex">
              <button type="button" aria-label="Öne al" disabled={si === 0} onClick={() => move(hs, si, -1, 'shelves')} className="grid h-8 w-8 place-items-center rounded-s bg-raised text-ink-2 disabled:opacity-30">
                <ArrowUp className="h-3.5 w-3.5 -rotate-90" aria-hidden />
              </button>
              <button type="button" aria-label="Arkaya al" disabled={si === hs.length - 1} onClick={() => move(hs, si, 1, 'shelves')} className="grid h-8 w-8 place-items-center rounded-s bg-raised text-ink-2 disabled:opacity-30">
                <ArrowDown className="h-3.5 w-3.5 -rotate-90" aria-hidden />
              </button>
            </div>
            ) : null}
          </li>
        );
      })}
      {owner ? (
      <li>
        <button
          type="button"
          onClick={() => setShelfDlg({ shelf: null, hallId: h.id, n: Date.now() })}
          className="flex h-full min-h-32 w-full flex-col items-center justify-center gap-1 rounded-m border border-dashed border-line-strong text-ink-2 hover:border-gold hover:text-ink"
        >
          <Plus className="h-5 w-5" aria-hidden />
          <span className="t-ui-s">Raf ekle</span>
        </button>
      </li>
      ) : null}
    </ul>
  );

  // Yüklenirken de başlık yerinde: sayfanın adı (h1) hemen okunur, veri gelince yerleşim kaymaz
  if (status.phase !== 'ready' && !halls.length)
    return (
      <>
        <PageHead id="kutuphane" title="Kütüphane" word={WORDS.kutuphane} plate="suleymaniye" inner="max-w-[1200px] px-4 md:px-6" />
        <div className="mx-auto max-w-[1200px] px-4 md:px-6" aria-hidden>
          <div className="skeleton h-40 rounded-l" />
        </div>
      </>
    );

  return (
    <>
    <PageHead
      id="kutuphane"
      title="Kütüphane"
      word={WORDS.kutuphane}
      plate="suleymaniye"
      inner="max-w-[1200px] px-4 md:px-6"
      lede={
          shelves.length ? (
            <span>
              {single ? '' : `${formatNumber(halls.length)} salon · `}
              {formatNumber(shelves.length)} raf ·{' '}
              {!owner ? (
                // Ziyaretçiye bakım işi değil, yerleşmiş olan gösterilir (K-26).
                `${formatNumber(books.length - unassigned)} kitap rafında`
              ) : unassigned ? (
                <Link href={catalogHref({ koleksiyon: 'tumu', akilli: 'raf-yok' })} className="text-gold underline-offset-4 hover:underline">
                  {formatNumber(unassigned)} kitap rafa atanmamış
                </Link>
              ) : (
                'tüm kitaplar rafta'
              )}
            </span>
          ) : (
            'Salonlar, dolaplar, raflar: her kitabın yeri burada görünür.'
          )
      }
      actions={
        owner ? <>
        {owner && shelves.length ? (
          <ButtonLink href="/panel/sayim" variant="secondary" icon={<ScanBarcode className="h-4.5 w-4.5" aria-hidden />}>
            Raf sayımı
          </ButtonLink>
        ) : null}
        {!owner ? null : single ? (
          singleShelves.length ? (
            <Button onClick={() => setBulk({ hallId: single.id, n: Date.now() })} icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
              Rafları ekle
            </Button>
          ) : null
        ) : halls.length ? (
          <Button onClick={() => setHallDlg({ hall: null, n: Date.now() })} icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
            Salon ekle
          </Button>
        ) : null}
        </> : undefined
      }
    />
    <div className="mx-auto max-w-[1200px] px-4 md:px-6">

      {halls.filter((h) => h.plan).map((h) => (
        <PlanSection key={h.id} hall={h} title={halls.length > 1 ? h.name : null} focusShelf={focusShelf} owner={owner} onShelf={setPanel} />
      ))}

      {!halls.length && !owner ? (
        <EmptyState title="Raf planı henüz hazır değil." glyph={<ShelfGlyph />}>
          Kitapların hangi rafta durduğu burada görünecek.
        </EmptyState>
      ) : !halls.length ? (
        <EmptyState
          title="Henüz salon ve raf tanımlamadın."
          glyph={<ShelfGlyph />}
          action={
            <Button onClick={() => setHallDlg({ hall: null, n: Date.now() })} icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
              İlk salonu ekle
            </Button>
          }
        >
          Önce kitapların durduğu odaları (salon), sonra her odadaki rafları kodlarıyla ekle. Kitapları tek tek ya da katalogda toplu seçerek raflara atayabilirsin.
        </EmptyState>
      ) : single && !orphanShelves.length ? (
        <>
          {singleShelves.length ? (
            <div className="mt-6 rounded-l border border-line bg-raised">{shelfGrid(single, singleShelves)}</div>
          ) : !owner ? (
            <EmptyState title="Raf planı henüz hazır değil." glyph={<ShelfGlyph />}>
              Kitapların hangi rafta durduğu burada görünecek.
            </EmptyState>
          ) : (
            <EmptyState
              title="Henüz raf yok."
              glyph={<ShelfGlyph />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button onClick={() => setBulk({ hallId: single.id, n: Date.now() })} icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
                    Rafları ekle
                  </Button>
                  <Button variant="secondary" onClick={() => setShelfDlg({ shelf: null, hallId: single.id, n: Date.now() })}>
                    Tek raf ekle
                  </Button>
                </div>
              }
            >
              Raflara verdiğin numaraları (A-01, A-02… ya da 1, 2, 3…) tek seferde ekle. Sonra Raf sayımında her rafın kitaplarını telefonla okutursun.
            </EmptyState>
          )}
          {owner ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-4 px-1 t-ui-s text-muted">
            <p className="w-full sm:w-auto">
              Bütün raflar <strong className="font-bold text-ink-2">{single.name}</strong> salonunda.
            </p>
            <button type="button" onClick={() => setHallDlg({ hall: single, n: Date.now() })} className="min-h-11 text-gold underline-offset-4 hover:underline">
              Salonun adını değiştir
            </button>
            <button type="button" onClick={() => setHallDlg({ hall: null, n: Date.now() })} className="min-h-11 text-gold underline-offset-4 hover:underline">
              Başka salon ekle
            </button>
          </div>
          ) : null}
        </>
      ) : (
        <div className="mt-6 space-y-6">
          {halls.map((h, hi) => {
            const hs = shelves.filter((s) => s.hallId === h.id);
            const count = hs.reduce((n, s) => n + (byShelf.get(s.id)?.length ?? 0), 0);
            return (
              <section key={h.id} id={`salon-${h.id}`} className="scroll-mt-24 overflow-hidden rounded-l border border-line bg-raised">
                <div className="flex items-center gap-3 border-b border-line px-4 py-3" style={{ boxShadow: `inset 4px 0 0 ${h.color ?? 'var(--gold)'}` }}>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-[24px] font-bold text-ink"><DisplayText text={h.name} /></h2>
                    <p className="t-ui-s text-muted">
                      {h.floor ? `${h.floor} · ` : ''}
                      {formatNumber(hs.length)} raf · {formatNumber(count)} kitap
                    </p>
                  </div>
                  {owner ? (
                  <div className="flex shrink-0 items-center">
                    <button type="button" aria-label="Yukarı taşı" disabled={hi === 0} onClick={() => move(halls, hi, -1, 'halls')} className="grid h-11 w-9 place-items-center text-ink-2 disabled:opacity-30">
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" aria-label="Aşağı taşı" disabled={hi === halls.length - 1} onClick={() => move(halls, hi, 1, 'halls')} className="grid h-11 w-9 place-items-center text-ink-2 disabled:opacity-30">
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" aria-label="Salonu düzenle" onClick={() => setHallDlg({ hall: h, n: Date.now() })} className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-card">
                      <Pencil className="h-4.5 w-4.5" aria-hidden />
                    </button>
                    {!hs.length ? (
                      <button type="button" aria-label="Salonu sil" onClick={() => setDelHall(h)} className="grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-coral/10 hover:text-coral">
                        <Trash2 className="h-4.5 w-4.5" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  ) : null}
                </div>
                {h.description ? <p className="px-4 pt-3 text-[15px] text-ink-2">{h.description}</p> : null}
                {shelfGrid(h, hs)}
              </section>
            );
          })}
          {orphanShelves.length ? (
            <section className="rounded-l border border-dashed border-line-strong p-4">
              <h2 className="t-title text-ink-2">Salonu silinmiş raflar</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {orphanShelves.map((s) => (
                  <button key={s.id} type="button" onClick={() => setPanel(s.id)} className="min-h-11 rounded-s border border-line-strong px-3 font-bold tabular text-ink">
                    {s.code}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      {hallDlg ? <HallDialog key={hallDlg.n} hall={hallDlg.hall} open onOpenChange={(o) => !o && setHallDlg(null)} /> : null}
      {bulk ? <BulkShelfDialog key={bulk.n} hallId={bulk.hallId} open onOpenChange={(o) => !o && setBulk(null)} /> : null}
      {shelfDlg ? <ShelfDialog key={shelfDlg.n} shelf={shelfDlg.shelf} hallId={shelfDlg.hallId} open onOpenChange={(o) => !o && setShelfDlg(null)} /> : null}
      <ShelfPanel
        shelf={panelShelf}
        books={panelShelf ? byShelf.get(panelShelf.id) ?? [] : []}
        open={!!panelShelf && !shelfDlg}
        onOpenChange={(o) => !o && setPanel(null)}
        onEdit={() => panelShelf && setShelfDlg({ shelf: panelShelf, hallId: panelShelf.hallId, n: Date.now() })}
      />
      <ConfirmDialog
        open={!!delHall}
        onOpenChange={(o) => !o && setDelHall(null)}
        title={`“${delHall?.name}” silinsin mi?`}
        description={
          delHall?.plan
            ? 'Salon boş; içinde raf yok. Bu salon için çizdiğin 3B plan (dolaplar, gözler) da silinecek ve geri getirilemez.'
            : 'Salon boş; içinde raf yok.'
        }
        confirmLabel={delHall?.plan ? 'Salonu ve planını sil' : 'Salonu sil'}
        danger
        onConfirm={async () => {
          const h = delHall!;
          setDelHall(null);
          try {
            await deleteHall(h.id);
            toast.success('Salon silindi.');
          } catch {
            toast.error('Silinemedi.');
          }
        }}
      />
    </div>
    </>
  );
}
