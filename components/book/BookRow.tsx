'use client';
// Liste satırı (DESIGN.md §8.3): küçük kapak, ad, yazar · yayınevi · yıl, sağda raf rozeti. 64px.
import Link from 'next/link';
import { memo } from 'react';
import { Check } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { Cover } from './Cover';
import { AuthorText, Highlighted, TitleText, useDisplay } from './Text';
import type { SelectProps } from './BookCard';
import { cn } from '@/lib/utils';
import { useIsOwner } from '@/lib/auth/AuthProvider';

export const BookRow = memo(function BookRow({
  book,
  terms,
  shelfCode,
  selecting,
  selected,
  onToggle,
}: { book: Book; terms?: string[]; shelfCode?: string } & SelectProps) {
  const d = useDisplay();
  const owner = useIsOwner();
  return (
    <div className={cn('group relative flex h-16 items-center gap-1 rounded-s', selected && 'bg-gold/10')}>
      {owner ? (
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        aria-label={`${book.title} seç`}
        onClick={(e) => onToggle(book.id, e)}
        className={cn(
          'hidden h-11 w-9 shrink-0 place-items-center md:grid',
          !selecting && !selected && 'opacity-0 focus-visible:opacity-100 group-hover:opacity-100',
        )}
      >
        <span className={cn('grid h-5 w-5 place-items-center rounded-xs border-2', selected ? 'border-gold bg-gold text-on-gold' : 'border-input text-transparent')}>
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
        </span>
      </button>
      ) : null}
      <Link
        href={`/kitap/${book.id}`}
        onClick={(e) => {
          if (owner && (selecting || e.shiftKey)) {
            e.preventDefault();
            onToggle(book.id, e);
          }
        }}
        className="flex h-full min-w-0 flex-1 items-center gap-3 rounded-s px-1 hover:bg-card"
      >
        <div className="w-9 shrink-0">
          <Cover book={book} className="shadow-book" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-[16px] font-medium text-ink">
            <TitleText title={book.title} terms={terms} />
          </p>
          <p className="truncate t-ui-s text-ink-2">
            <AuthorText author={book.author} terms={terms} />
            {book.publisher ? (
              <span className="text-muted">
                {' · '}
                <Highlighted text={d.name(book.publisher)} terms={terms} />
              </span>
            ) : null}
            <span className="tabular text-muted"> · {book.year ?? '—'}</span>
          </p>
        </div>
        {shelfCode ? (
          <span className="shrink-0 rounded-xs border border-line-strong px-1.5 py-0.5 font-sans text-xs font-bold tabular text-ink-2">{shelfCode}</span>
        ) : null}
      </Link>
    </div>
  );
});
