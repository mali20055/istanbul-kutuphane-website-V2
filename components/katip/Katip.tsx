'use client';
// Kütüphane Kâtibi (PRODUCT.md §5.6, MOTION.md İmza 8): sadece koleksiyondaki kitaplardan, gerekçeli öneri.
// Dayanıklılık: genişletme düşse de seçime geçilir; seçim düşse de yerel sonuçlar gösterilir; sohbet
// sekme boyunca korunur (kitaba gidip geri dönünce kaybolmaz); takip soruları önceki turu bağlam alır.
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUp, CloudOff, Feather, History, RotateCcw, Sparkles, SquarePen } from 'lucide-react';
import { booksStore, useBooks, useShelvesMap } from '@/lib/books/store';
import type { Book } from '@/lib/books/schema';
import { candidates, expand, KatipError, pick } from '@/lib/katip/client';
import type { Expansion } from '@/lib/katip/protocol';
import { collator } from '@/lib/search/sort';
import { useOnline } from '@/lib/hooks/useOnline';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText, useDisplay } from '@/components/book/Text';
import { formatNumber } from '@/lib/format/number';
import { isCollective } from '@/lib/format/title';
import { cn } from '@/lib/utils';
import { PageHead, WORDS } from '@/components/shell/PageHead';

type Phase = 'genisletiyor' | 'seciyor' | 'bitti' | 'hata';
type Turn = {
  id: number;
  soru: string;
  phase: Phase;
  giris: string;
  picks: { id: string; neden: string }[];
  local: string[];
  note: string | null;
  terms: string[];
  vektor?: Expansion['vektor'];
  /** Bu tur bir önceki sorunun devamı olarak mı soruldu? */
  takip?: boolean;
  /** Oturum deposundan geri yüklendi: animasyonsuz gösterilir. */
  restored?: boolean;
};

const SESSION_KEY = 'katip:oturum';
const HISTORY_KEY = 'katip:gecmis';
// "bunlardan 1950 öncesi olanlar", "peki Galata?", "başka ne var" gibi devam soruları
const FOLLOW_UP = /(^|\s)(bunlar\S*|onlar\S*|içlerinden|arasından|hangisi|hangileri|peki|başka|daha)(\s|$|[?.,!])/;

function loadTurns(): Turn[] {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const list = raw ? (JSON.parse(raw) as Turn[]) : [];
    // Yarıda kalmış tur (sayfa yenilendi) yeniden sorulabilir halde gösterilir.
    if (!Array.isArray(list)) return [];
    return list.map((t) => ({ ...t, restored: true, ...(t.phase === 'bitti' || t.phase === 'hata' ? {} : { phase: 'hata' as const, note: 'Bu soru yarıda kaldı.' }) }));
  } catch {
    return [];
  }
}

function loadHistory(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as unknown;
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

function useExamples(books: Book[]) {
  return useMemo(() => {
    const topics = new Map<string, number>();
    const authors = new Map<string, number>();
    for (const b of books) {
      for (const t of b.topics) topics.set(t, (topics.get(t) ?? 0) + 1);
      if (b.authors[0] && !isCollective(b.authors[0])) authors.set(b.authors[0], (authors.get(b.authors[0]) ?? 0) + 1);
    }
    const top = (m: Map<string, number>, n: number) => [...m].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0])).slice(0, n).map(([k]) => k);
    return { topics: top(topics, 8), authors: top(authors, 3) };
  }, [books]);
}

/** Bekleme göstergesi: divit ucundan çıkan mürekkep bir satır çizer, döngüyle. */
function InkWait({ phase }: { phase: Phase }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => s + 1), 2600);
    return () => clearInterval(t);
  }, []);
  const lines = phase === 'genisletiyor' ? ['Soruyu okuyor…', 'Eski adlarını hatırlıyor…', 'Semtleri, yapıları düşünüyor…'] : ['Raflara bakıyor…', 'Künyeleri tartıyor…', 'Gerekçesini yazıyor…'];
  return (
    <div className="flex items-center gap-3 text-ink-2" role="status">
      <span className="relative inline-flex">
        <svg viewBox="0 0 140 18" className="h-[18px] w-[120px] text-gold" fill="none" aria-hidden>
          <path d="M2 11c12-8 20 6 32-1s18-6 28 0 18 4 28-2 16-3 28 1 10 2 18 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="katip-ink" />
        </svg>
      </span>
      <span key={step % lines.length} className="t-ui-s anim-fade">
        {lines[step % lines.length]}
      </span>
    </div>
  );
}

/** Giriş cümlesi kelime kelime belirir (opaklık, kayma yok). */
function Words({ text, animate }: { text: string; animate: boolean }) {
  if (!animate) return <>{text}</>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((w, i) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            <span key={i} className="katip-word" style={{ '--i': Math.min(i / 2, 60) } as CSSProperties}>
              {w}
            </span>
          ),
        )}
      </span>
    </>
  );
}

function Pick({ book, neden, i, shelf, animate }: { book: Book; neden?: string; i: number; shelf?: string; animate: boolean }) {
  return (
    <li className={animate ? 'katip-pull' : ''} style={{ '--i': Math.min(i, 12) } as CSSProperties}>
      <Link href={`/kitap/${book.id}`} className="group relative flex h-full gap-3.5 rounded-m border border-line bg-raised/90 p-3 transition-colors hover:border-gold/60 md:p-3.5">
        <div className="w-[60px] shrink-0 md:w-[68px]">
          <Cover book={book} className="shadow-book transition-transform duration-300 group-hover:-translate-y-0.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <p className="line-clamp-2 flex-1 font-serif text-[16px] font-medium leading-snug text-ink md:text-[17px]">
              <TitleText title={book.title} />
            </p>
            {shelf ? <span className="mt-0.5 shrink-0 rounded-xs border border-gold/50 px-1.5 py-0.5 font-sans text-xs font-bold tabular text-gold">{shelf}</span> : null}
          </div>
          <p className="mt-0.5 truncate t-ui-s text-ink-2">
            <AuthorText author={book.author} />
            {book.year ? <span className="text-muted"> · {book.year}</span> : null}
          </p>
          {neden ? <p className="mt-2 border-l-2 border-gold/50 pl-2.5 text-[14.5px] italic leading-snug text-ink-2">{neden}</p> : null}
        </div>
      </Link>
    </li>
  );
}

export function Katip() {
  const books = useBooks();
  const shelves = useShelvesMap();
  const online = useOnline();
  const d = useDisplay();
  const params = useSearchParams();
  const ex = useExamples(books);
  const [text, setText] = useState('');
  // Sayfa yalnız istemcide çizilir (app/(app)/katip/page.tsx, ClientOnly): depodan tembel okuma güvenli.
  const [turns, setTurns] = useState<Turn[]>(() => (typeof window === 'undefined' ? [] : loadTurns()));
  const [history, setHistory] = useState<string[]>(() => (typeof window === 'undefined' ? [] : loadHistory()));
  const abort = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const asked = useRef(false);
  const busy = turns.some((t) => t.phase === 'genisletiyor' || t.phase === 'seciyor');

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(turns.slice(-12)));
    } catch {
      /* gizli sekme / kota: sohbet sadece bellekte kalır */
    }
  }, [turns]);

  const examples = useMemo(() => {
    const out: string[] = [];
    ex.topics.slice(0, 4).forEach((t) => out.push(`${d.name(t)} üzerine neler var?`));
    if (ex.authors[0]) out.push(`${d.name(ex.authors[0])} kitaplarından hangileri var?`);
    if (out.length < 4) out.push('Boğaziçi yalılarıyla ilgili ne var?', 'Bizans surları hakkında neler var?', 'Lale Devri İstanbul’unu anlatanlar');
    return [...new Set(out)].slice(0, 5);
  }, [ex, d]);

  function remember(q: string) {
    setHistory((h) => {
      const next = [q, ...h.filter((x) => x !== q)].slice(0, 6);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* yok say */
      }
      return next;
    });
  }

  async function ask(soru: string, opts: { replace?: number } = {}) {
    const q = soru.trim();
    if (!q || busy) return;
    setText('');
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    const id = Date.now();
    remember(q);

    // Takip sorusu: önceki (başarılı) tur bağlam olur.
    const prior = [...turns].reverse().find((t) => t.id !== opts.replace && t.phase === 'bitti');
    const takip = !!prior && FOLLOW_UP.test(q.toLocaleLowerCase('tr-TR'));
    const onceki = prior?.soru;
    const context = takip && prior ? [...prior.picks.map((p) => p.id), ...prior.local] : [];

    const update = (p: Partial<Turn>) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
    const fresh: Turn = { id, soru: q, phase: 'genisletiyor', giris: '', picks: [], local: [], note: null, terms: [], takip };
    setTurns((ts) => (opts.replace != null ? ts.map((t) => (t.id === opts.replace ? fresh : t)) : [...ts, fresh]));
    setTimeout(() => document.getElementById(`tur-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);

    let cands: Book[] = [];
    try {
      const exp = await expand(q, ac.signal, onceki);
      cands = candidates(q, exp, context);
      update({ phase: 'seciyor', terms: [...exp.anahtarKelimeler, ...exp.esAnlamlilar.slice(0, 4)], vektor: exp.vektor });
      const picks: { id: string; neden: string }[] = [];
      let failed = false;
      for await (const ev of pick(q, cands, ac.signal, onceki, exp.bilet)) {
        if (ev.type === 'giris') update({ giris: ev.metin });
        else if (ev.type === 'oneri') {
          picks.push({ id: ev.id, neden: ev.neden });
          update({ picks: [...picks] });
        } else if (ev.type === 'hata') failed = true;
      }
      if (failed && !picks.length) throw new KatipError('unavailable', 'Kâtibe ulaşılamadı');
      update({ phase: 'bitti', local: picks.length ? [] : cands.slice(0, 12).map((b) => b.id) });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      const kind = e instanceof KatipError ? e.kind : 'other';
      if (!cands.length) cands = candidates(q, null, context);
      const note =
        kind === 'offline'
          ? 'Çevrimdışısın. Kâtip çevrimiçi olunca yanıt verir; şimdilik yerel arama sonuçları:'
          : kind === 'limit'
            ? 'Kâtibin soru sınırı doldu (saatlik ya da günlük). Biraz sonra tekrar dene; bu arada yerel arama sonuçları:'
            : kind === 'closed'
              ? 'Kâtip şu an ziyaretçilere kapalı. Yerel arama sonuçları:'
              : kind === 'stale'
                ? 'Sayfa eski kalmış; yenileyip tekrar sor. Şimdilik yerel arama sonuçları:'
                : kind === 'auth'
                  ? 'Oturum doğrulanamadı. Çıkış yapıp yeniden girmen gerekebilir. Yerel arama sonuçları:'
                  : 'Kâtibe şu an ulaşılamıyor. Yerel arama sonuçları gerekçesiz gösteriliyor.';
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, phase: 'hata', note, local: t.picks.length ? [] : cands.slice(0, 24).map((b) => b.id) } : t)));
    }
  }

  function newTopic() {
    abort.current?.abort();
    setTurns([]);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  useEffect(() => {
    const s = params.get('soru');
    if (s && !asked.current && books.length) {
      asked.current = true;
      // Aynı soru az önce sorulduysa (geri tuşuyla dönüldü) yeniden sorma.
      if (!turns.some((t) => t.soru === s.trim())) setTimeout(() => void ask(s), 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, books.length]);

  useEffect(() => () => abort.current?.abort(), []);

  return (
    <>
    {!turns.length ? (
      <PageHead
        id="katip"
        size="tall"
        title="Kütüphane Kâtibi"
        word={WORDS.katip}
        plate="ayasofya"
        inner="max-w-[820px] px-4 md:px-6"
      >
        <p className="mt-5 font-display text-[34px] font-semibold leading-[1] text-ink md:text-[48px]">
          Ne arıyorsan <em className="font-medium text-gold">sor</em>,
          <br className="hidden sm:block" /> raflardan bulayım.
        </p>
      </PageHead>
    ) : null}
    <div className={cn('relative mx-auto flex max-w-[820px] flex-col px-4 md:px-6', turns.length ? 'min-h-[calc(100dvh-180px)] pt-4 lg:pt-10' : 'min-h-[calc(100dvh-420px)]')}>
      {!turns.length ? (
        <div className="flex flex-1 flex-col pb-8">
          <p className="max-w-[56ch] text-[16px] leading-relaxed text-ink-2 md:text-[17px]">
            Bir konu, semt, dönem ya da kişi yaz. Kâtip yalnızca bu kitaplıktaki {books.length ? <strong className="font-semibold text-ink tabular">{formatNumber(books.length)}</strong> : null} kitabın arasından önerir ve her önerinin
            gerekçesini söyler. Künyelere (ad, yazar, yayınevi, yıl) ve varsa açıklamaya bakar; kitabı okumuş gibi davranmaz.
          </p>

          {examples.length ? (
            <div className="mt-9">
              <p className="t-eyebrow text-muted">Raflarından sorular</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {examples.map((e, i) => (
                  <li key={e} className="katip-pull" style={{ '--i': i + 2 } as CSSProperties}>
                    <button
                      type="button"
                      onClick={() => void ask(e)}
                      disabled={!online}
                      className="group flex min-h-12 w-full items-center gap-3 rounded-m border border-line bg-raised/70 px-3.5 py-2.5 text-left text-[15.5px] text-ink-2 transition-colors hover:border-gold/70 hover:text-ink disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4 shrink-0 text-gold/70 transition-colors group-hover:text-gold" aria-hidden />
                      <span className="font-serif italic">{e}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {history.length ? (
            <div className="mt-7">
              <p className="flex items-center gap-2 t-eyebrow text-muted">
                <History className="h-3.5 w-3.5" aria-hidden /> Son sorduğun
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {history.map((h) => (
                  <li key={h}>
                    <button type="button" onClick={() => void ask(h)} disabled={!online} className="min-h-11 max-w-[320px] truncate rounded-full border border-line px-3.5 text-[14.5px] text-ink-2 hover:border-gold hover:text-ink disabled:opacity-50">
                      {h}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex-1 space-y-12 pb-8">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-caps text-[12px] tracking-[0.22em] text-gold">
              <Feather className="h-4 w-4" strokeWidth={1.5} aria-hidden /> KÂTİP
            </p>
            <button type="button" onClick={newTopic} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 t-ui-s text-ink-2 hover:text-gold disabled:opacity-40">
              <SquarePen className="h-4 w-4" aria-hidden /> Yeni konu
            </button>
          </div>
          {turns.map((t) => {
            const animate = !t.restored;
            const picked = t.picks.map((p) => ({ b: booksStore.get(p.id), neden: p.neden })).filter((x): x is { b: Book; neden: string } => !!x.b);
            const local = t.local.map((id) => booksStore.get(id)).filter((b): b is Book => !!b);
            const waiting = t.phase === 'genisletiyor' || (t.phase === 'seciyor' && !t.giris && !picked.length);
            return (
              <section key={t.id} id={`tur-${t.id}`} aria-live="polite" aria-busy={waiting} className="katip-turn scroll-mt-24 lg:scroll-mt-28">
                <div className="flex justify-end">
                  <p className="katip-slip max-w-[88%] font-serif text-[17px] italic leading-snug text-ink md:text-[18px]">
                    {t.takip ? <span className="mb-1 block not-italic t-eyebrow text-gold/80">Devam sorusu</span> : null}
                    {t.soru}
                  </p>
                </div>
                <div className="mt-5 md:pl-1">
                  {waiting ? <InkWait phase={t.phase} /> : null}
                  {t.giris ? (
                    <p className="max-w-[62ch] font-serif text-[18px] leading-relaxed text-ink md:text-[19px]">
                      <Words text={t.giris} animate={animate} />
                    </p>
                  ) : null}
                  {picked.length ? (
                    <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                      {picked.map((p, i) => (
                        <Pick key={p.b.id} book={p.b} neden={p.neden} i={i} shelf={shelves.get(p.b.location)?.code} animate={animate} />
                      ))}
                    </ol>
                  ) : null}
                  {t.phase === 'bitti' && !picked.length ? (
                    <p className="mt-2 text-[15.5px] text-ink-2">{local.length ? 'Kâtip doğrudan bir öneri bulamadı. Terimlerle eşleşenler:' : 'Bu konuda kitaplıkta bir şey bulamadım.'}</p>
                  ) : null}
                  {t.note ? (
                    <p className="mt-3 flex items-start gap-2 rounded-s border-l-2 border-amber bg-amber/10 px-3 py-2 t-ui-s text-ink">
                      <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden />
                      {t.note}
                    </p>
                  ) : null}
                  {local.length ? (
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {local.map((b, i) => (
                        <Pick key={b.id} book={b} i={i} shelf={shelves.get(b.location)?.code} animate={animate} />
                      ))}
                    </ul>
                  ) : null}
                  {t.phase === 'hata' && !local.length && !picked.length ? <p className="mt-2 text-[15px] text-ink-2">Yerel aramada da eşleşen kitap çıkmadı.</p> : null}
                  {(t.phase === 'bitti' || t.phase === 'hata') && (t.terms.length || t.phase === 'hata') ? (
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {t.terms.length ? (
                        <p className="t-ui-s text-muted">
                          Baktığı yerler: <span className="text-ink-2">{t.terms.slice(0, 8).join(' · ')}</span>
                          {t.vektor === 'tamam' ? <span> · anlamca yakın kitaplar</span> : null}
                        </p>
                      ) : null}
                      {t.phase === 'hata' ? (
                        <button type="button" onClick={() => void ask(t.soru, { replace: t.id })} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 t-ui-s font-bold text-gold disabled:opacity-40">
                          <RotateCcw className="h-4 w-4" aria-hidden /> Tekrar sor
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })}

        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
        className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-10 mt-auto bg-gradient-to-t from-bg from-70% to-transparent pb-3 pt-6 lg:bottom-0"
      >
        {!online ? <p className="mb-2 t-ui-s text-amber">Çevrimdışısın. Kâtip çevrimiçi olunca yanıt verir; yerel arama yine çalışır.</p> : null}
        <div className="flex items-end gap-2 rounded-m border border-input bg-card p-1.5 shadow-lift focus-within:border-gold focus-within:glow-gold">
          <label htmlFor="katip-soru" className="sr-only">
            Kâtibe sor
          </label>
          <textarea
            ref={inputRef}
            id="katip-soru"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void ask(text);
              }
            }}
            rows={1}
            maxLength={500}
            enterKeyHint="send"
            placeholder={turns.length ? 'Devam et: “bunlardan 1950 öncesi olanlar”…' : 'Boğaziçi yalılarıyla ilgili ne var?'}
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-[16px] text-ink outline-none [field-sizing:content] placeholder:text-muted"
          />
          <button type="submit" disabled={!text.trim() || busy} aria-label="Sor" className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-m bg-gold text-on-gold transition-opacity disabled:opacity-40')}>
            <ArrowUp className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </form>
    </div>
    </>
  );
}
