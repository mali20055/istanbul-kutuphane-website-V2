'use client';
// Kütüphane Kâtibi (PRODUCT.md §5.6): sadece koleksiyondaki kitaplardan, gerekçeli öneri.
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, CloudOff, Feather, RotateCcw } from 'lucide-react';
import { booksStore, useBooks } from '@/lib/books/store';
import type { Book } from '@/lib/books/schema';
import { candidates, expand, KatipError, pick } from '@/lib/katip/client';
import { collator } from '@/lib/search/sort';
import { useOnline } from '@/lib/hooks/useOnline';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText, useDisplay } from '@/components/book/Text';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

type Turn = {
  id: number;
  soru: string;
  phase: 'genisletiyor' | 'seciyor' | 'bitti' | 'hata';
  giris: string;
  picks: { id: string; neden: string }[];
  local: string[];
  note: string | null;
  terms: string[];
};

function useExamples(books: Book[]) {
  return useMemo(() => {
    const topics = new Map<string, number>();
    const authors = new Map<string, number>();
    for (const b of books) {
      for (const t of b.topics) topics.set(t, (topics.get(t) ?? 0) + 1);
      if (b.authors[0] && !/kol+ektif/i.test(b.authors[0])) authors.set(b.authors[0], (authors.get(b.authors[0]) ?? 0) + 1);
    }
    const top = (m: Map<string, number>, n: number) => [...m].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0])).slice(0, n).map(([k]) => k);
    return { topics: top(topics, 8), authors: top(authors, 3) };
  }, [books]);
}

function Ink() {
  return (
    <svg viewBox="0 0 120 16" className="h-4 w-28 text-gold" fill="none" aria-hidden>
      <path d="M2 10c12-8 20 6 32-1s18-6 28 0 18 4 28-2 16-3 28 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="katip-ink" />
    </svg>
  );
}

function Pick({ book, neden, i }: { book: Book; neden?: string; i: number }) {
  return (
    <li className="anim-rise" style={{ animationDelay: `${Math.min(i, 10) * 80}ms` }}>
      <Link href={`/kitap/${book.id}`} className="flex gap-3 rounded-m border border-line bg-raised p-3 hover:border-gold/60">
        <div className="w-14 shrink-0 md:w-16">
          <Cover book={book} className="shadow-book" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-serif text-[16px] font-medium leading-snug text-ink">
            <TitleText title={book.title} />
          </p>
          <p className="truncate t-ui-s text-ink-2">
            <AuthorText author={book.author} />
            {book.year ? <span className="text-muted"> · {book.year}</span> : null}
          </p>
          {neden ? <p className="mt-1.5 text-[14px] italic leading-snug text-ink-2">{neden}</p> : null}
        </div>
      </Link>
    </li>
  );
}

export function Katip() {
  const books = useBooks();
  const online = useOnline();
  const d = useDisplay();
  const params = useSearchParams();
  const ex = useExamples(books);
  const [text, setText] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const abort = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const busy = turns.some((t) => t.phase === 'genisletiyor' || t.phase === 'seciyor');

  const examples = useMemo(() => {
    const out: string[] = [];
    ex.topics.slice(0, 4).forEach((t) => out.push(`${d.name(t)} üzerine neler var?`));
    if (ex.authors[0]) out.push(`${d.name(ex.authors[0])} kitaplarından hangileri bende?`);
    return out.slice(0, 5);
  }, [ex, d]);

  async function ask(soru: string) {
    const q = soru.trim();
    if (!q || busy) return;
    setText('');
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    const id = Date.now();
    const update = (p: Partial<Turn>) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
    setTurns((ts) => [...ts, { id, soru: q, phase: 'genisletiyor', giris: '', picks: [], local: [], note: null, terms: [] }]);
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 50);

    let cands: Book[] = [];
    try {
      const exp = await expand(q, ac.signal);
      cands = candidates(q, exp);
      update({ phase: 'seciyor', terms: [...exp.anahtarKelimeler, ...exp.esAnlamlilar.slice(0, 4)] });
      const picks: { id: string; neden: string }[] = [];
      for await (const ev of pick(q, cands, ac.signal)) {
        if (ev.type === 'giris') update({ giris: ev.metin });
        else if (ev.type === 'oneri') {
          picks.push({ id: ev.id, neden: ev.neden });
          update({ picks: [...picks] });
        } else if (ev.type === 'hata') throw new KatipError('unavailable', ev.mesaj);
      }
      update({ phase: 'bitti', local: picks.length ? [] : cands.slice(0, 12).map((b) => b.id) });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      const kind = e instanceof KatipError ? e.kind : 'other';
      if (!cands.length) cands = candidates(q, null);
      const note =
        kind === 'offline'
          ? 'Çevrimdışısın. Kâtip çevrimiçi olunca yanıt verir; şimdilik yerel arama sonuçları:'
          : kind === 'limit'
            ? 'Kâtibe kısa sürede çok soru soruldu. Biraz sonra tekrar dene. Yerel arama sonuçları:'
            : kind === 'auth'
              ? 'Oturum doğrulanamadı. Çıkış yapıp yeniden girmen gerekebilir. Yerel arama sonuçları:'
              : 'Kâtibe şu an ulaşılamıyor. Yerel arama sonuçları gerekçesiz gösteriliyor.';
      update({ phase: 'hata', note, local: cands.slice(0, 24).map((b) => b.id) });
    }
  }

  useEffect(() => {
    const s = params.get('soru');
    if (s && !asked.current && books.length) {
      asked.current = true;
      void ask(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, books.length]);

  useEffect(() => () => abort.current?.abort(), []);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-180px)] max-w-[760px] flex-col px-4 pt-4 md:px-6 lg:pt-10">
      {!turns.length ? (
        <div className="flex flex-1 flex-col justify-center pb-6">
          <Feather className="h-9 w-9 text-gold" strokeWidth={1.3} aria-hidden />
          <h1 className="mt-3 t-display-l text-ink">Kâtibe sor</h1>
          <p className="mt-2 max-w-prose text-[16px] leading-relaxed text-ink-2">
            Bir konu, semt, dönem ya da kişi yaz; kâtip yalnızca senin {books.length ? formatNumber(books.length) : ''} kitabın arasından önerir. Kitapların künyesine (ad, yazar, yayınevi, yıl) bakarak akıl yürütür, içeriklerini okumuş gibi davranmaz.
          </p>
          {examples.length ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {examples.map((e) => (
                <li key={e}>
                  <button type="button" onClick={() => void ask(e)} disabled={!online} className="min-h-11 rounded-m border border-line-strong px-3 text-left text-[15px] text-ink-2 hover:border-gold hover:text-ink disabled:opacity-50">
                    {e}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <div className="flex-1 space-y-10 pb-6">
          {turns.map((t) => {
            const picked = t.picks.map((p) => ({ b: booksStore.get(p.id), neden: p.neden })).filter((x): x is { b: Book; neden: string } => !!x.b);
            const local = t.local.map((id) => booksStore.get(id)).filter((b): b is Book => !!b);
            return (
              <section key={t.id} aria-live="polite">
                <p className="ml-auto w-fit max-w-[85%] rounded-l rounded-br-xs bg-card px-4 py-2.5 text-[16px] text-ink">{t.soru}</p>
                <div className="mt-4">
                  {t.phase === 'genisletiyor' || (t.phase === 'seciyor' && !t.giris) ? (
                    <div className="flex items-center gap-3 text-ink-2" role="status">
                      <Ink />
                      <span className="t-ui-s">{t.phase === 'genisletiyor' ? 'Kâtip soruyu düşünüyor…' : 'Raflara bakıyor…'}</span>
                    </div>
                  ) : null}
                  {t.terms.length ? <p className="mt-2 t-ui-s text-muted">Aranan: {t.terms.slice(0, 8).join(' · ')}</p> : null}
                  {t.giris ? <p className="mt-2 font-serif text-[18px] leading-relaxed text-ink">{t.giris}</p> : null}
                  {picked.length ? (
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {picked.map((p, i) => (
                        <Pick key={p.b.id} book={p.b} neden={p.neden} i={i} />
                      ))}
                    </ul>
                  ) : null}
                  {t.phase === 'bitti' && !picked.length ? (
                    <p className="mt-2 text-[15px] text-ink-2">{local.length ? 'Kâtip doğrudan bir öneri bulamadı. Terimlerle eşleşenler:' : 'Bu konuda kitaplığında bir şey bulamadım.'}</p>
                  ) : null}
                  {t.note ? (
                    <p className="mt-2 flex items-start gap-2 rounded-s border-l-2 border-amber bg-amber/10 px-3 py-2 t-ui-s text-ink">
                      <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden />
                      {t.note}
                    </p>
                  ) : null}
                  {local.length ? (
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {local.map((b, i) => (
                        <Pick key={b.id} book={b} i={i} />
                      ))}
                    </ul>
                  ) : null}
                  {t.phase === 'hata' && !local.length ? <p className="mt-2 text-[15px] text-ink-2">Yerel aramada da eşleşen kitap çıkmadı.</p> : null}
                  {t.phase === 'hata' ? (
                    <button type="button" onClick={() => void ask(t.soru)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 t-ui-s font-bold text-gold">
                      <RotateCcw className="h-4 w-4" aria-hidden /> Tekrar sor
                    </button>
                  ) : null}
                </div>
              </section>
            );
          })}
          <div ref={endRef} />
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
        className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-10 mt-auto bg-bg/95 pb-3 pt-2 backdrop-blur-sm lg:bottom-0"
      >
        {!online ? <p className="mb-2 t-ui-s text-amber">Çevrimdışısın. Kâtip çevrimiçi olunca yanıt verir; yerel arama yine çalışır.</p> : null}
        <div className="flex items-end gap-2 rounded-m border border-input bg-card p-1.5 focus-within:border-gold focus-within:glow-gold">
          <label htmlFor="katip-soru" className="sr-only">
            Kâtibe sorun
          </label>
          <textarea
            id="katip-soru"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void ask(text);
              }
            }}
            rows={1}
            maxLength={500}
            placeholder="Boğaziçi yalılarıyla ilgili ne var?"
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-[16px] text-ink outline-none [field-sizing:content] placeholder:text-muted"
          />
          <button type="submit" disabled={!text.trim() || busy} aria-label="Sor" className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-m bg-gold text-on-gold transition-opacity disabled:opacity-40')}>
            <ArrowUp className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </form>
    </div>
  );
}
