'use client';
// Sanal sonuç listesi (PRODUCT.md §5.3): ızgara, liste ve ahşap raf. @tanstack/react-virtual, pencere kaydırması.
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { ArrowRight } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import type { Shelf } from '@/lib/shelves/schema';
import type { View } from '@/lib/catalog/url-state';
import { BookCard, type SelectProps } from '@/components/book/BookCard';
import { BookRow } from '@/components/book/BookRow';
import { Spine, spineWidth } from '@/components/book/Spine';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText } from '@/components/book/Text';

type Common = {
  books: Book[];
  terms: string[];
  view: View;
  compact: boolean;
  shelves: Map<string, Shelf>;
  scrollKey: string;
} & Omit<SelectProps, 'selected'> & { selected: Set<string> };

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      setW(el.clientWidth);
      setTop(el.getBoundingClientRect().top + window.scrollY);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, w, top };
}

/** Kaydırma konumu: detaydan geri gelince aynı yer (PRODUCT.md §4). */
function useScrollMemory(key: string, ready: boolean) {
  const restored = useRef(false);
  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const y = Number(sessionStorage.getItem(`kaydirma:${key}`) ?? 0);
    if (y > 0) requestAnimationFrame(() => window.scrollTo(0, y));
  }, [key, ready]);
  useEffect(() => {
    let t = 0;
    const save = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => sessionStorage.setItem(`kaydirma:${key}`, String(window.scrollY)), 120);
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      window.clearTimeout(t);
    };
  }, [key]);
}

export function Results(p: Common) {
  const { ref, w, top } = useWidth();
  useScrollMemory(p.scrollKey, w > 0 && p.books.length > 0);
  return (
    <div ref={ref} className="w-full">
      {w > 0 ? (
        p.view === 'liste' ? <ListView {...p} top={top} /> : p.view === 'raf' ? <ShelfView {...p} width={w} top={top} /> : <GridView {...p} width={w} top={top} />
      ) : null}
    </div>
  );
}

function GridView({ books, terms, compact, width, top, selecting, selected, onToggle, onLongPress }: Common & { width: number; top: number }) {
  const gap = width < 640 ? 14 : 22;
  const min = compact ? (width < 640 ? 96 : 120) : width < 640 ? 150 : 136;
  const cols = Math.max(2, Math.min(compact ? 10 : 8, Math.floor((width + gap) / (min + gap))));
  const cardW = (width - gap * (cols - 1)) / cols;
  const rowH = Math.round(cardW * 1.5 + (compact ? 48 : 86) + gap);
  const rows = Math.ceil(books.length / cols);
  const v = useWindowVirtualizer({ count: rows, estimateSize: () => rowH, overscan: 4, scrollMargin: top });
  useEffect(() => v.measure(), [rowH, v]);
  return (
    <div style={{ height: v.getTotalSize(), position: 'relative' }}>
      {v.getVirtualItems().map((r) => (
        <div
          key={r.key}
          className="absolute inset-x-0 grid"
          style={{ transform: `translateY(${r.start - v.options.scrollMargin}px)`, height: rowH, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, columnGap: gap }}
        >
          {books.slice(r.index * cols, r.index * cols + cols).map((b, i) => (
            <BookCard
              key={b.id}
              book={b}
              terms={terms}
              compact={compact}
              priority={r.index === 0 && i < cols}
              selecting={selecting}
              selected={selected.has(b.id)}
              onToggle={onToggle}
              onLongPress={onLongPress}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function ListView({ books, terms, shelves, top, selecting, selected, onToggle, onLongPress }: Common & { top: number }) {
  const v = useWindowVirtualizer({ count: books.length, estimateSize: () => 68, overscan: 10, scrollMargin: top });
  return (
    <div style={{ height: v.getTotalSize(), position: 'relative' }}>
      {v.getVirtualItems().map((r) => {
        const b = books[r.index];
        return (
          <div key={b.id} className="absolute inset-x-0 border-b border-line" style={{ transform: `translateY(${r.start - v.options.scrollMargin}px)`, height: 68 }}>
            <BookRow
              book={b}
              terms={terms}
              shelfCode={shelves.get(b.location)?.code}
              selecting={selecting}
              selected={selected.has(b.id)}
              onToggle={onToggle}
              onLongPress={onLongPress}
            />
          </div>
        );
      })}
    </div>
  );
}

const SHELF_ROW = 232;

function ShelfView({ books, width, top }: Common & { width: number; top: number }) {
  const rows = useMemo(() => {
    const out: Book[][] = [];
    let cur: Book[] = [];
    let used = 0;
    const inner = width - 24;
    for (const b of books) {
      const w = spineWidth(b) + 2;
      if (used + w > inner && cur.length) {
        out.push(cur);
        cur = [];
        used = 0;
      }
      cur.push(b);
      used += w;
    }
    if (cur.length) out.push(cur);
    return out;
  }, [books, width]);
  const [active, setActive] = useState<string | null>(null);
  const activeBook = active ? books.find((b) => b.id === active) : undefined;
  const v = useWindowVirtualizer({ count: rows.length, estimateSize: () => SHELF_ROW, overscan: 3, scrollMargin: top });
  return (
    <>
      <div style={{ height: v.getTotalSize(), position: 'relative' }}>
        {v.getVirtualItems().map((r) => (
          <div key={r.key} className="absolute inset-x-0 flex flex-col justify-end" style={{ transform: `translateY(${r.start - v.options.scrollMargin}px)`, height: SHELF_ROW }}>
            <div className="flex items-end gap-[2px] px-3">
              {rows[r.index].map((b) => (
                <Spine key={b.id} book={b} active={active === b.id} onSelect={() => setActive((a) => (a === b.id ? null : b.id))} />
              ))}
            </div>
            <div className="wood-shelf h-4 rounded-xs" aria-hidden />
          </div>
        ))}
      </div>
      {activeBook ? (
        <div className="anim-rise fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md rounded-l border border-line-strong bg-raised p-3 shadow-lift lg:bottom-6">
          <Link href={`/kitap/${activeBook.id}`} className="flex items-center gap-3">
            <div className="w-16 shrink-0">
              <Cover book={activeBook} className="shadow-book" priority />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 font-serif text-[17px] font-medium text-ink">
                <TitleText title={activeBook.title} />
              </p>
              <p className="truncate t-ui-s text-ink-2">
                <AuthorText author={activeBook.author} /> · {activeBook.year ?? '—'}
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-gold" aria-hidden />
            <span className="sr-only">Kitabı aç</span>
          </Link>
        </div>
      ) : null}
    </>
  );
}
