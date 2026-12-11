'use client';
// Son eklenenler: ahşap rafta ayakta duran kitaplar. Boy ebattan (sizeClass), kapaklar alt çizgiye oturur.
// Farede üstüne gelince kitap raftan hafifçe çekilir (MOTION.md İmza 4).
import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Book, SizeClass } from '@/lib/books/schema';
import { Cover } from '@/components/book/Cover';
import { AuthorText, TitleText } from '@/components/book/Text';

const HEIGHT: Record<SizeClass, number> = { cep: 0.82, orta: 0.92, buyuk: 1, album: 1.08 };

export function ShelfStrip({ books }: { books: Book[] }) {
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:-mx-6 md:px-6 xl:mx-0 xl:px-0">
      <div className="inline-flex min-w-full flex-col">
        <ul className="flex items-end gap-3.5 px-3 md:gap-5 md:px-5">
          {books.map((b, i) => {
            const k = HEIGHT[b.sizeClass ?? 'orta'];
            return (
              <li key={b.id} className="shelf-book shrink-0" style={{ '--k': k, '--d': `${Math.min(i, 12) * 28}ms` } as CSSProperties}>
                <Link href={`/kitap/${b.id}`} className="group block" aria-label={b.title}>
                  <div className="shelf-book-inner sheen rounded-[1px_3px_3px_1px]">
                    <Cover book={b} className="cover-spine !rounded-[1px_3px_3px_1px] shadow-book" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="shelf-plank" aria-hidden />
        <ul className="mt-5 flex gap-3.5 px-3 md:gap-5 md:px-5" aria-hidden>
          {books.map((b) => (
            <li key={b.id} className="shelf-caption shrink-0" style={{ '--k': HEIGHT[b.sizeClass ?? 'orta'] } as CSSProperties}>
              <p className="line-clamp-2 font-serif text-[14px] leading-snug text-ink">
                <TitleText title={b.title} />
              </p>
              <p className="mt-0.5 truncate t-ui-s text-muted">
                <AuthorText author={b.author} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
