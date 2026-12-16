'use client';
// Ö5: olası çift kayıtlar. Yan yana karşılaştırma; "bunu tut" (öbürünün boş alanlarını tamamla, fazlasını
// çöp kutusuna taşı), "çöp kutusuna", "ayrı kitaplar". Hiçbir şey kendiliğinden silinmez.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Check, GitMerge, Split, Trash2 } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { booksStore, hallsStore, useBooks, useBooksMap, useShelvesMap } from '@/lib/books/store';
import { dismissedFrom, findDuplicates, planFill, type DupGroup, type FillPlan } from '@/lib/quality/duplicates';
import { backupBooks, dismissDuplicates, mergeDuplicate } from '@/lib/quality/mutations';
import { trashWithUndo } from '@/lib/books/trash-actions';
import { syncNote, writeErrorMessage } from '@/lib/books/write-feedback';
import { formatDate, formatMoney, formatNumber } from '@/lib/format/number';
import { formatIsbn } from '@/lib/isbn';
import { placeOf, type Places } from '@/components/sahaf/SahafResult';
import { Cover } from '@/components/book/Cover';
import { useDisplay } from '@/components/book/Text';
import { Button } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';

type Fact = { label: string; value: (b: Book, p: Places) => string };

const FACTS: Fact[] = [
  { label: 'Yazar', value: (b) => b.author || '—' },
  { label: 'Yayınevi', value: (b) => b.publisher || '—' },
  { label: 'Yıl', value: (b) => (b.year != null ? String(b.year) : '—') },
  { label: 'Sayfa', value: (b) => (b.pages != null ? formatNumber(b.pages) : '—') },
  { label: 'Ebat', value: (b) => b.size || '—' },
  { label: 'ISBN', value: (b) => (b.isbn ? formatIsbn(b.isbn) : '—') },
  { label: 'Raf', value: (b, p) => placeOf(b, p) },
  { label: 'Kapak', value: (b) => (b.coverStatus === 'missing' ? 'yok' : 'var') },
  { label: 'Açıklama', value: (b) => (b.description ? `${formatNumber(b.description.length)} harf` : 'yok') },
  { label: 'Konu', value: (b) => (b.topics.length ? formatNumber(b.topics.length) : 'yok') },
  { label: 'Alış', value: (b) => formatMoney(b.price) },
  { label: 'Eklenme', value: (b) => (b.createdAt ? formatDate(b.createdAt) : 'bilinmiyor') },
];

/** Kayıt kimliğinin kaynağı (DATA.md: eski içe aktarma sayısal, Android UUID, Firestore 20 karakter). */
function originOf(id: string) {
  if (/^\d+$/.test(id)) return 'eski içe aktarma';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(id)) return 'Android';
  return 'bu site';
}

type MergeStep = { drop: Book; fill: FillPlan; topics: string[]; tags: string[] };
type Pending = { group: DupGroup; keep: Book; steps: MergeStep[] };

/** Birden çok fazlalık: her adımda tutulan kaydın güncel hali üzerinden plan çıkarılır. */
function planSteps(keep: Book, drops: Book[], shelfIds: ReadonlySet<string>): MergeStep[] {
  let cur: Book = { ...keep };
  return drops.map((drop) => {
    const p = planFill(cur, drop, shelfIds);
    const next = { ...cur } as Record<string, unknown>;
    for (const f of p.fill) next[f.field] = f.value;
    cur = { ...(next as Book), topics: [...cur.topics, ...p.topics], tags: [...cur.tags, ...p.tags] };
    return { drop, ...p };
  });
}

function GroupCard({ group, books, places, onKeep }: { group: DupGroup; books: Book[]; places: Places; onKeep: (g: DupGroup, keep: Book) => void }) {
  const d = useDisplay();
  const [busy, setBusy] = useState(false);
  const values = FACTS.map((f) => books.map((b) => f.value(b, places)));
  const differs = values.map((vs) => new Set(vs).size > 1);

  const separate = async () => {
    setBusy(true);
    try {
      const res = await dismissDuplicates(group.ids);
      toast.success(`Ayrı kitaplar olarak işaretlendi; bir daha önerilmez.${syncNote(res)}`, {
        action: { label: 'Geri al', onClick: () => void res.undo().catch((e) => toast.error(writeErrorMessage(e))) },
      });
    } catch (e) {
      toast.error(writeErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-l border border-line bg-raised/60 p-4">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 t-ui-s">
        <span className={cn('rounded-s border px-2 py-0.5 font-bold', group.level === 'kesin' ? 'border-amber/60 text-amber' : 'border-line-strong text-ink-2')}>
          {group.level === 'kesin' ? 'Büyük olasılıkla aynı kitap' : 'Olası'}
        </span>
        <span className="text-muted">{group.why.join(' · ')}</span>
      </p>
      <div className={cn('mt-3 grid gap-3', books.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {books.map((b, i) => (
          <article key={b.id} className="flex flex-col rounded-m border border-line bg-card/40 p-3" aria-label={`${i + 1}. kayıt`}>
            <Link href={`/kitap/${b.id}`} className="group flex items-start gap-3">
              <div className="w-14 shrink-0">
                <Cover book={b} className="shadow-book" />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-3 font-serif text-[16px] font-medium leading-snug text-ink group-hover:text-gold-bright">{d.title(b.title)}</p>
                <p className="mt-1 t-ui-s text-muted">
                  Kayıt {b.id.length > 10 ? `${b.id.slice(0, 8)}…` : b.id} · {originOf(b.id)}
                </p>
              </div>
            </Link>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 t-ui-s">
              {FACTS.map((f, fi) => (
                <div key={f.label} className="contents">
                  <dt className="text-muted">{f.label}</dt>
                  <dd className={cn('min-w-0 break-words', differs[fi] ? 'font-bold text-gold-bright' : 'text-ink-2')}>{values[fi][i]}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-2 pt-3">
              <Button size="s" className="h-11 flex-1" icon={<GitMerge className="h-4 w-4" aria-hidden />} onClick={() => onKeep(group, b)}>
                Bunu tut
              </Button>
              <Button variant="ghost" size="s" className="h-11 text-coral hover:text-coral" icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={() => void trashWithUndo([b.id])}>
                Çöp kutusuna
              </Button>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="t-ui-s text-muted">Farklı olan bilgiler altın renkte.</p>
        <Button variant="ghost" size="s" className="h-11" loading={busy} icon={<Split className="h-4 w-4" aria-hidden />} onClick={() => void separate()}>
          Ayrı kitaplar
        </Button>
      </div>
    </li>
  );
}

const LEVELS = [
  ['hepsi', 'Hepsi'],
  ['kesin', 'Büyük olasılıkla'],
  ['olasi', 'Olası'],
] as const;

export function Duplicates() {
  const d = useDisplay();
  const books = useBooks();
  const booksMap = useBooksMap();
  const shelves = useShelvesMap();
  const halls = hallsStore.useMap();
  const places: Places = { shelves, halls };
  const [level, setLevel] = useState<(typeof LEVELS)[number][0]>('hepsi');
  const [limit, setLimit] = useState(10);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);

  // Ham belgeler kitap listesiyle aynı anda değişir: "ayrı kitaplar" işaretleri listeyle birlikte güncellenir.
  const groups = useMemo(() => findDuplicates(books, dismissedFrom((id) => booksStore.raw(id))), [books]);
  const shown = groups.filter((g) => level === 'hepsi' || g.level === level);
  const kesin = groups.filter((g) => g.level === 'kesin').length;

  const onKeep = (group: DupGroup, keep: Book) => {
    const drops = group.ids.filter((id) => id !== keep.id).flatMap((id) => booksMap.get(id) ?? []);
    setPending({ group, keep, steps: planSteps(keep, drops, new Set(shelves.keys())) });
  };

  const run = async () => {
    if (!pending) return;
    setBusy(true);
    const { keep, steps } = pending;
    const undos: (() => Promise<unknown>)[] = [];
    let synced = true;
    try {
      backupBooks('cift-kayit', [keep.id, ...steps.map((s) => s.drop.id)]);
      for (const s of steps) {
        const res = await mergeDuplicate(keep.id, s.drop.id, s.fill, s.topics, s.tags);
        undos.unshift(res.undo);
        synced &&= res.synced;
      }
      setPending(null);
      const filled = steps.reduce((n, s) => n + s.fill.length + (s.topics.length ? 1 : 0) + (s.tags.length ? 1 : 0), 0);
      toast.success(
        `${steps.length > 1 ? `${formatNumber(steps.length)} fazla kayıt` : 'Fazla kayıt'} çöp kutusuna taşındı${filled ? `, ${formatNumber(filled)} bilgi tutulan kayda eklendi` : ''}.${syncNote({ synced })}`,
        {
          duration: 12_000,
          action: {
            label: 'Geri al',
            onClick: () => {
              void (async () => {
                try {
                  for (const u of undos) await u();
                  toast.success('Geri alındı.');
                } catch (e) {
                  toast.error(writeErrorMessage(e));
                }
              })();
            },
          },
        },
      );
    } catch (e) {
      toast.error(writeErrorMessage(e, 3));
      // Yarıda kaldıysa yazılan adımlar geri alınabilsin.
      if (undos.length) toast('Bazı kayıtlar birleşti.', { action: { label: 'Geri al', onClick: () => void Promise.all(undos.map((u) => u())) } });
    } finally {
      setBusy(false);
    }
  };

  if (!groups.length)
    return (
      <div className="mt-8">
        <EmptyState title="Çift kayıt görünmüyor" glyph={<Check className="h-6 w-6" aria-hidden />}>
          Aynı ad ve yazarla iki kez girilmiş kitap bulunmadı. “Ayrı kitaplar” dediklerin de burada çıkmaz.
        </EmptyState>
      </div>
    );

  return (
    <div className="mt-6">
      <p className="text-[15px] text-ink-2">
        Ad, yazar, yıl ve ISBN’e göre aynı kitap olabilecek kayıtlar. Aynı kitabın iki nüshası sende varsa “Ayrı kitaplar” de; liste bir daha önermez. Ciltler (1, 2, II, III) ayrı sayılır.
      </p>
      <div role="radiogroup" aria-label="Güven" className="mt-4 flex flex-wrap gap-1.5">
        {LEVELS.map(([k, label]) => {
          const n = k === 'hepsi' ? groups.length : k === 'kesin' ? kesin : groups.length - kesin;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={level === k}
              onClick={() => {
                setLevel(k);
                setLimit(10);
              }}
              className={cn('min-h-11 rounded-full border px-4 t-ui-s font-bold transition-colors', level === k ? 'border-gold bg-gold text-on-gold' : 'border-line-strong text-ink-2 hover:border-gold/60')}
            >
              {label} <span className="tabular opacity-80">{formatNumber(n)}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-col gap-4">
        {shown.slice(0, limit).map((g) => {
          const bs = g.ids.flatMap((id) => booksMap.get(id) ?? []);
          return bs.length >= 2 ? <GroupCard key={g.id} group={g} books={bs} places={places} onKeep={onKeep} /> : null;
        })}
      </ul>
      {shown.length > limit ? (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => setLimit((l) => l + 10)}>
            {formatNumber(Math.min(10, shown.length - limit))} grup daha
          </Button>
        </div>
      ) : null}

      <ResponsiveDialog
        alert
        open={!!pending}
        onOpenChange={(o) => !o && !busy && setPending(null)}
        title="Bu kaydı tut, öbürünü çöp kutusuna taşı"
        description={pending ? <span className="text-ink">{d.title(pending.keep.title)}</span> : null}
        width="max-w-lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)} disabled={busy}>
              Vazgeç
            </Button>
            <Button loading={busy} onClick={() => void run()}>
              Yedeği indir ve birleştir
            </Button>
          </>
        }
      >
        {pending ? (
          <>
            <ul className="divide-y divide-line border-y border-line">
              {pending.steps.map((s) => (
                <li key={s.drop.id} className="py-2.5">
                  <p className="text-[15px] text-ink">
                    Kayıt {s.drop.id.length > 10 ? `${s.drop.id.slice(0, 8)}…` : s.drop.id} çöp kutusuna taşınır.
                  </p>
                  {s.fill.length || s.topics.length || s.tags.length ? (
                    <ul className="mt-1 t-ui-s text-ink-2">
                      {s.fill.map((f) => (
                        <li key={f.field}>
                          <span className="text-muted">{f.label}:</span> {f.field === 'description' ? `${formatNumber(String(f.value).length)} harflik açıklama` : f.field === 'location' ? placeOf({ location: String(f.value), shelfPos: null }, places) : String(f.value)}
                        </li>
                      ))}
                      {s.topics.length ? (
                        <li>
                          <span className="text-muted">Konu:</span> {s.topics.join(', ')}
                        </li>
                      ) : null}
                      {s.tags.length ? (
                        <li>
                          <span className="text-muted">Etiket:</span> {s.tags.join(', ')}
                        </li>
                      ) : null}
                      <li className="mt-1 text-muted">Bunlar tutulan kayıtta boş olduğu için oradan eklenir.</li>
                    </ul>
                  ) : (
                    <p className="mt-1 t-ui-s text-muted">Tutulan kayıtta eksik bir bilgi yok; yalnız taşınır.</p>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 t-ui-s text-ink-2">
              Dolu alanların hiçbiri değişmez. Kapak taşınmaz. Önce kayıtların şimdiki hali JSON olarak bu cihaza iner; çöp kutusundan ya da bildirimdeki “Geri al”la geri dönebilirsin.
            </p>
          </>
        ) : null}
      </ResponsiveDialog>
    </div>
  );
}
