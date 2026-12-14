'use client';
// Rafa yerleştirme animasyonu demosu (K-32). Rastgele bir kitap rastgele bir göze "atanır" ve 3D'de canlandırılır.
// Hiçbir şey kaydedilmez: eklenen kitaplar yalnız bu sayfanın belleğinde durur, sayfadan çıkınca silinir.
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LibraryBig, ListVideo, Play, RotateCcw, Shuffle } from 'lucide-react';
import { useBooks, useHalls, useSyncStatus } from '@/lib/books/store';
import { spineColor } from '@/lib/books/color';
import type { Book } from '@/lib/books/schema';
import { draftPlan, normCode, parsePlan, planCells, type Plan } from '@/lib/plan/model';
import { spineWidth, usePlanFills, type CellFill, type SpineInfo } from '@/lib/plan/fills';
import { ASSIGN_ANIMS, type AssignAnim } from '@/lib/plan/anims';
import { Button } from '@/components/ui/Button';
import { Cover } from '@/components/book/Cover';
import { cn } from '@/lib/utils';
import type { Plan3DControl } from './Plan3D';

const Plan3D = dynamic(() => import('./Plan3D').then((m) => m.Plan3D), {
  ssr: false,
  loading: () => <div className="skeleton h-full w-full rounded-l" aria-hidden />,
});

const pick = <T,>(list: T[]): T | null => (list.length ? list[Math.floor(Math.random() * list.length)] : null);
const toSpine = (b: Book): SpineInfo => ({ color: b.coverColor ?? spineColor(b.id), w: spineWidth(b), title: b.title, author: b.authors[0] ?? b.author });

export function PlanDemo() {
  const halls = useHalls();
  const books = useBooks();
  const status = useSyncStatus();
  const hall = halls.find((h) => h.plan) ?? null;
  const plan: Plan = useMemo(() => parsePlan(hall?.plan) ?? draftPlan(), [hall?.plan]);
  if (status.phase !== 'ready' && !books.length)
    return (
      <div className="mx-auto max-w-[1400px] px-4 pt-8" aria-hidden>
        <div className="skeleton h-[60vh] rounded-l" />
      </div>
    );
  return <Demo plan={plan} books={books} sample={!hall} />;
}

function Demo({ plan, books, sample }: { plan: Plan; books: Book[]; sample: boolean }) {
  const { fills } = usePlanFills();
  const codes = useMemo(() => {
    const out: string[] = [];
    for (const list of planCells(plan).values()) for (const b of list) if (b.code && !b.void) out.push(b.code);
    return [...new Set(out)].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
  }, [plan]);
  const withTitle = useMemo(() => books.filter((b) => b.title), [books]);

  // Demoda eklenenler: gerçek dolulukların üstüne, yalnız bellekte.
  const [extra, setExtra] = useState<Map<string, SpineInfo[]>>(new Map());
  const merged = useMemo(() => {
    if (!extra.size) return fills;
    const m = new Map<string, CellFill>(fills);
    for (const [code, add] of extra) {
      const base = m.get(code) ?? { count: 0, books: [] };
      m.set(code, { count: base.count + add.length, books: [...base.books.slice(0, base.count), ...add] });
    }
    return m;
  }, [fills, extra]);

  const [book, setBook] = useState<Book | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [variant, setVariant] = useState<AssignAnim>('suzulus');
  const [control, setControl] = useState<Plan3DControl | null>(null);
  const [playing, setPlaying] = useState<{ book: Book; code: string; label: string } | null>(null);
  const [msg, setMsg] = useState('');
  const alive = useRef(true);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // İlk kitap ve göz: sayfa açılınca rastgele (render sırasında değil, istemcide).
  useEffect(() => {
    queueMicrotask(() => {
      setBook((b) => b ?? pick(withTitle));
      setCode((c) => c ?? pick(codes));
    });
  }, [withTitle, codes]);

  const run = useCallback(
    async (v: AssignAnim, b: Book, c: string) => {
      if (!control) return false;
      const label = ASSIGN_ANIMS.find((a) => a.key === v)!.label;
      const info = toSpine(b);
      // Telefonda düğmeler 3D'nin altında: oynarken sahne görünsün.
      const r = stage.current?.getBoundingClientRect();
      if (r && (r.top < 0 || r.bottom > window.innerHeight)) stage.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      setPlaying({ book: b, code: c, label });
      setMsg(`${label}: “${b.title}” → ${c}`);
      const res = await control.assign({ code: c, color: info.color, w: info.w, variant: v, cover: { title: b.title, author: b.author, url: b.thumbUrl ?? b.imageUrl ?? undefined } });
      if (!alive.current) return false;
      setPlaying(null);
      if (res === 'missing') {
        setMsg(`${c} bu planda yok.`);
        return false;
      }
      setExtra((m) => new Map(m).set(c, [...(m.get(c) ?? []), info]));
      setMsg(res === 'full' ? `${c} dolu: kitap sayıldı ama gözde yeri kalmadığı için 3D'de çizilmez.` : `“${b.title}” ${c} gözüne yerleşti. (Demo: kaydedilmedi.)`);
      return true;
    },
    [control],
  );

  const playOne = () => {
    if (book && code && !playing) void run(variant, book, code);
  };

  const [queue, setQueue] = useState(false);
  const playAll = async () => {
    if (!control || playing || queue) return;
    setQueue(true);
    for (const a of ASSIGN_ANIMS) {
      const b = pick(withTitle);
      const c = pick(codes);
      if (!b || !c || !alive.current) break;
      setVariant(a.key);
      setBook(b);
      setCode(c);
      const ok = await run(a.key, b, c);
      if (!ok || !alive.current) break;
      await new Promise((r) => setTimeout(r, 900));
      control.overview();
      await new Promise((r) => setTimeout(r, 1000));
    }
    if (alive.current) setQueue(false);
  };

  const applyCode = () => {
    const c = normCode(codeInput);
    if (!c) return;
    if (codes.includes(c)) {
      setCode(c);
      setMsg('');
    } else setMsg(`${c} bu planda yok. Plandaki kodlardan birini yaz (ör. ${codes[0] ?? 'A1-1'}).`);
  };

  const busy = !!playing || queue;
  const added = [...extra.values()].reduce((n, l) => n + l.length, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-3 md:px-6 lg:pt-8">
      <nav aria-label="Konum" className="t-eyebrow text-gold">
        <Link href="/panel" className="hover:text-gold-bright">
          Panel
        </Link>
        <span className="mx-1.5 text-muted" aria-hidden>
          /
        </span>
        <Link href="/panel/plan" className="hover:text-gold-bright">
          Kütüphane planı
        </Link>
      </nav>
      <h1 className="mt-1 font-display text-[34px] font-bold leading-tight text-ink md:text-[44px]">Rafa yerleştirme: animasyon demosu</h1>
      <p className="mt-1 max-w-[70ch] text-[15px] text-ink-2">
        Bir kitaba raf konumu atandığında 3D planda ne olacağını dene. Beş canlandırmadan birini seç, oynat; en çok hangisini sevdiğini söyle, kalıcı olarak o kullanılsın.{' '}
        <strong className="text-ink">Demo: hiçbir şey kaydedilmez.</strong>
        {sample ? ' Henüz kayıtlı planın olmadığı için örnek plan kullanılıyor.' : ''}
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div ref={stage} className="relative scroll-mt-20 lg:sticky lg:top-20 lg:self-start">
          <Plan3D plan={plan} fills={merged} onReady={setControl} label="Yerleştirme animasyonu demosu: 3D kütüphane" className="h-[52vh] min-h-[340px] w-full lg:h-[calc(100vh-6.5rem)] lg:max-h-[780px]" />
          {playing ? (
            <div className="pointer-events-none absolute bottom-2 left-2 flex sm:bottom-auto sm:top-2 max-w-[min(340px,calc(100%-1rem))] items-center gap-3 rounded-m border border-white/15 bg-black/70 p-2 pr-3 text-[#f1e6cf] backdrop-blur-sm">
              <div className="w-10 shrink-0">
                <Cover book={playing.book} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-[15px] font-semibold">{playing.book.title}</p>
                <p className="t-ui-s text-[#d9ccb4]">
                  → <span className="font-bold tabular-nums text-[#e8b85a]">{playing.code}</span> · {playing.label}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <section aria-labelledby="demo-kitap" className="rounded-l border border-line bg-raised p-4">
            <h2 id="demo-kitap" className="t-eyebrow text-muted">
              Kitap
            </h2>
            {book ? (
              <div className="mt-2 flex items-start gap-3">
                <div className="w-14 shrink-0">
                  <Cover book={book} />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-[17px] font-semibold leading-snug text-ink">{book.title}</p>
                  {book.author ? <p className="t-ui-s text-ink-2">{book.author}</p> : null}
                  <p className="mt-0.5 t-ui-s text-muted">{book.pages ? `${book.pages} sayfa` : 'Sayfa sayısı yok: kalınlık tahmini'}</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 t-ui text-ink-2">Katalogda kitap yok.</p>
            )}
            <Button variant="ghost" size="s" className="mt-2" disabled={busy || !withTitle.length} onClick={() => setBook(pick(withTitle))} icon={<Shuffle className="h-4 w-4" aria-hidden />}>
              Başka kitap
            </Button>
          </section>

          <section aria-labelledby="demo-raf" className="rounded-l border border-line bg-raised p-4">
            <h2 id="demo-raf" className="t-eyebrow text-muted">
              Raf konumu
            </h2>
            <p className="mt-1 font-sans text-[28px] font-bold tabular-nums text-gold">{code ?? '—'}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="s" disabled={busy || !codes.length} onClick={() => setCode(pick(codes))} icon={<Shuffle className="h-4 w-4" aria-hidden />}>
                Başka raf
              </Button>
              <form
                className="flex items-center gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCode();
                }}
              >
                <label htmlFor="demo-kod" className="sr-only">
                  Raf kodu yaz
                </label>
                <input
                  id="demo-kod"
                  list="demo-kodlar"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Kod yaz"
                  autoComplete="off"
                  className="h-11 w-28 rounded-s border border-input bg-card px-2 font-sans tabular-nums text-ink"
                />
                <datalist id="demo-kodlar">
                  {codes.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <Button type="submit" variant="secondary" size="s" disabled={busy}>
                  Seç
                </Button>
              </form>
            </div>
          </section>

          <fieldset className="rounded-l border border-line bg-raised p-4" disabled={busy}>
            <legend className="sr-only">Animasyon</legend>
            <p className="t-eyebrow text-muted" aria-hidden>
              Animasyon
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {ASSIGN_ANIMS.map((a, i) => (
                <label
                  key={a.key}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-m border p-2.5 transition-colors',
                    variant === a.key ? 'border-gold bg-gold/10' : 'border-line hover:border-input',
                    busy && 'cursor-default opacity-70',
                  )}
                >
                  <input type="radio" name="demo-anim" value={a.key} checked={variant === a.key} onChange={() => setVariant(a.key)} className="mt-1 h-4 w-4 accent-[var(--gold)]" />
                  <span className="min-w-0">
                    <span className="block font-sans text-[15px] font-bold text-ink">
                      {i + 1}. {a.label}
                    </span>
                    <span className="block t-ui-s text-ink-2">{a.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <Button size="l" onClick={playOne} disabled={!control || busy || !book || !code} loading={!!playing && !queue} icon={<Play className="h-5 w-5" aria-hidden />}>
              Oynat
            </Button>
            <Button size="l" variant="secondary" onClick={() => void playAll()} disabled={!control || busy || !codes.length} loading={queue} icon={<ListVideo className="h-5 w-5" aria-hidden />}>
              Beşini sırayla
            </Button>
            <Button
              variant="ghost"
              disabled={busy || !withTitle.length}
              onClick={() => {
                // Bütün gözlere rastgele kitaplar (yalnız bu sayfada): dolu bir kütüphanenin nasıl görüneceği
                const m = new Map(extra);
                for (const c of codes) {
                  const n = 12 + Math.floor(Math.random() * 34);
                  const list = [...(m.get(c) ?? [])];
                  for (let i = 0; i < n; i++) list.push(toSpine(pick(withTitle)!));
                  m.set(c, list);
                }
                setExtra(m);
                setMsg('Raflar örnek kitaplarla dolduruldu (yalnız bu sayfada). Yakına gel: sırtlarda adlar okunur.');
              }}
              icon={<LibraryBig className="h-4.5 w-4.5" aria-hidden />}
            >
              Rafları örnekle doldur
            </Button>
            <Button
              variant="ghost"
              disabled={busy || !added}
              onClick={() => {
                setExtra(new Map());
                control?.overview();
                setMsg('Sahne gerçek hâline döndü.');
              }}
              icon={<RotateCcw className="h-4.5 w-4.5" aria-hidden />}
            >
              Sahneyi sıfırla{added ? ` (${added})` : ''}
            </Button>
          </div>
          <p role="status" aria-live="polite" className="min-h-[1.5em] t-ui-s text-ink-2">
            {msg}
          </p>
        </div>
      </div>
    </div>
  );
}
