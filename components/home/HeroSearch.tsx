'use client';
// Ana sayfa anlık araması: yazarken sonuç, sayfadan ayrılmadan "var mı?" cevabı. Enter → ilk sonuç
// ya da katalog. Katalogla aynı motor (useQuickSearch).
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useQuickSearch } from '@/lib/search/useQuickSearch';
import { FinderResults, resultRowId } from '@/components/search/FinderResults';
import { rememberSearch } from '@/components/search/Finder';
import { cn } from '@/lib/utils';

export function HeroSearch({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const r = useQuickSearch(q, 6);
  const rows = r.empty ? 0 : r.total ? r.hits.length + 1 : r.descriptionOnly.length;
  const show = open && !r.empty;

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const pick = (href: string) => {
    rememberSearch(q);
    setOpen(false);
    router.push(href);
  };

  return (
    <div ref={box} className={cn('relative', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          if (r.total) {
            const b = r.hits[active];
            pick(b ? `/kitap/${b.id}` : `/katalog?q=${encodeURIComponent(q)}`);
          } else if (r.descriptionOnly[active]) pick(`/kitap/${r.descriptionOnly[active].id}`);
          else pick(`/katip?soru=${encodeURIComponent(q)}`);
        }}
      >
        <label
          className={cn(
            'hero-search group relative flex h-16 items-center rounded-m border bg-card/90 transition-[border-color,box-shadow] lg:h-[72px]',
            show ? 'border-gold glow-gold rounded-b-none' : 'border-input focus-within:border-gold focus-within:glow-gold',
          )}
        >
          <Search className="ml-5 h-5.5 w-5.5 shrink-0 text-gold" aria-hidden />
          <span className="sr-only">Kitaplıkta ara</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                if (q) setQ('');
                else (e.target as HTMLInputElement).blur();
                setOpen(false);
              } else if (e.key === 'ArrowDown' && rows) {
                e.preventDefault();
                setOpen(true);
                setActive((a) => (a + 1) % rows);
              } else if (e.key === 'ArrowUp' && rows) {
                e.preventDefault();
                setActive((a) => (a - 1 + rows) % rows);
              }
            }}
            role="combobox"
            aria-expanded={show}
            aria-controls="ana-liste"
            aria-activedescendant={show && rows ? resultRowId('ana', active) : undefined}
            aria-autocomplete="list"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Örn. Koçu, Galata, Boğaziçi yalıları…"
            className="h-full min-w-0 flex-1 bg-transparent px-4 font-serif text-[19px] text-ink outline-none placeholder:text-muted lg:text-[21px]"
          />
          {q ? (
            <button type="button" onClick={() => setQ('')} aria-label="Temizle" className="mr-2 grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:text-ink">
              <X className="h-5 w-5" aria-hidden />
            </button>
          ) : (
            <kbd className="mr-4 hidden rounded-xs border border-line-strong px-1.5 py-0.5 font-sans text-xs text-muted lg:inline">Ctrl K</kbd>
          )}
        </label>
      </form>
      {show ? (
        <div className="anim-fade absolute inset-x-0 top-full z-30 max-h-[min(62vh,560px)] overflow-y-auto rounded-b-m border border-t-0 border-gold bg-raised shadow-lift">
          <FinderResults r={r} active={active} onHover={setActive} onPick={pick} prefix="ana" />
        </div>
      ) : null}
    </div>
  );
}
