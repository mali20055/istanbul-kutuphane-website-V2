'use client';
// Izgara kartı (DESIGN.md §8.3): 2:3 kapak, ad (2 satır), yazar (1 satır), yıl. Tek bağlantı.
import Link from 'next/link';
import { memo, useRef, ViewTransition } from 'react';
import { Check } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { Cover } from './Cover';
import { Kosebent } from '@/components/ornament/Kosebent';
import { AuthorText, TitleText } from './Text';
import { cn } from '@/lib/utils';
import { useIsOwner } from '@/lib/auth/AuthProvider';

export type SelectProps = {
  selecting: boolean;
  selected: boolean;
  onToggle: (id: string, e: { shiftKey: boolean }) => void;
  onLongPress: (id: string) => void;
};

function useLongPress(cb: () => void) {
  const t = useRef<number | null>(null);
  const fired = useRef(false);
  const clear = () => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  return {
    /** Uzun basma az önce tetiklendiyse true döner ve bayrağı sıfırlar. */
    consume: () => {
      const f = fired.current;
      fired.current = false;
      return f;
    },
    handlers: {
      onTouchStart: () => {
        fired.current = false;
        clear();
        t.current = window.setTimeout(() => {
          fired.current = true;
          navigator.vibrate?.(12);
          cb();
        }, 480);
      },
      onTouchMove: clear,
      onTouchEnd: clear,
      onTouchCancel: clear,
      onContextMenu: (e: React.MouseEvent) => {
        if (fired.current) e.preventDefault();
      },
    },
  };
}

/** Farede kapak işaretçiye doğru en fazla 6° eğilir (MOTION.md İmza 4). Dokunmatikte CSS bunu kapatır. */
function tilt(e: React.PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;
  const py = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--ry', `${(px * 12).toFixed(2)}deg`);
  el.style.setProperty('--rx', `${(-py * 10).toFixed(2)}deg`);
}
function untilt(e: React.PointerEvent<HTMLDivElement>) {
  e.currentTarget.style.removeProperty('--ry');
  e.currentTarget.style.removeProperty('--rx');
}

export const BookCard = memo(function BookCard({
  book,
  terms,
  priority,
  compact,
  selecting,
  selected,
  onToggle,
  onLongPress,
}: { book: Book; terms?: string[]; priority?: boolean; compact?: boolean } & SelectProps) {
  // Seçim (toplu işler) yalnız sahibe (K-26).
  const owner = useIsOwner();
  const lp = useLongPress(() => owner && onLongPress(book.id));
  return (
    <div className="group relative">
      <Link
        href={`/kitap/${book.id}`}
        className="block rounded-s outline-offset-4"
        draggable={false}
        {...lp.handlers}
        onClick={(e) => {
          if (lp.consume()) {
            e.preventDefault();
            return;
          }
          if (owner && (selecting || e.shiftKey)) {
            e.preventDefault();
            onToggle(book.id, e);
          }
        }}
      >
        <div
          className={cn('card-cover sheen rounded-s', selected && 'ring-2 ring-gold ring-offset-2 ring-offset-bg')}
          onPointerMove={tilt}
          onPointerLeave={untilt}
        >
          <ViewTransition name={`kapak-${book.id}`} share="cover-morph" default="none">
            <Cover book={book} priority={priority} className="shadow-book cover-spine" />
          </ViewTransition>
          <span className="card-corners" aria-hidden>
            <Kosebent position="tl" className="absolute left-1 top-1 !h-5 !w-5 text-gold-bright" />
            <Kosebent position="tr" className="absolute right-1 top-1 !h-5 !w-5 text-gold-bright" />
            <Kosebent position="bl" className="absolute bottom-1 left-1 !h-5 !w-5 text-gold-bright" />
            <Kosebent position="br" className="absolute bottom-1 right-1 !h-5 !w-5 text-gold-bright" />
          </span>
        </div>
        <div className={cn('mt-2.5', compact && 'mt-1.5')}>
          <h3 className={cn('t-card line-clamp-2 text-ink', compact && 'text-[13px]')}>
            <TitleText title={book.title} terms={terms} />
          </h3>
          {!compact ? (
            <p className="mt-0.5 truncate t-ui-s text-ink-2">
              <AuthorText author={book.author} terms={terms} />
            </p>
          ) : null}
          {!compact ? <p className="t-ui-s tabular text-muted">{book.year ?? '—'}</p> : null}
        </div>
      </Link>
      {owner ? (
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        aria-label={`${book.title} seç`}
        onClick={(e) => onToggle(book.id, e)}
        className={cn(
          'absolute left-0 top-0 grid h-11 w-11 place-items-center transition-opacity',
          selecting || selected ? 'opacity-100' : 'opacity-0 focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100',
        )}
      >
        <span
          className={cn(
            'grid h-6 w-6 place-items-center rounded-xs border-2 shadow-book',
            selected ? 'border-gold bg-gold text-on-gold' : 'border-[#f3e8d2] bg-black/40 text-transparent',
          )}
        >
          <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
        </span>
      </button>
      ) : null}
    </div>
  );
});
