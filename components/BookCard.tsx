'use client';

import React from 'react';
import { Book } from '@/lib/types';
import { BookCoverArt } from './BookCoverArt';
import { MapPin, Calendar, BookMarked } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
}

export function BookCard({ book, onSelect }: BookCardProps) {
  return (
    <article
      id={`book-card-${book.id}`}
      onClick={() => onSelect(book)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(book);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${book.title} - ${book.author}`}
      className="group relative flex flex-col justify-between rounded-lg border border-[#C59B27]/40 bg-[#FAF5EB] p-2.5 sm:p-3.5 shadow-md hover:shadow-xl hover:border-[#C59B27] transition-all duration-300 cursor-pointer overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-[#C59B27]"
    >
      {/* Subtle gold leaf corner accent on hover */}
      <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute top-0 right-0 border-t-8 border-r-8 border-t-[#C59B27] border-r-[#C59B27] border-b-8 border-l-8 border-b-transparent border-l-transparent" />
      </div>

      {/* Top: Book Cover */}
      <div className="relative mb-3 overflow-hidden rounded shadow-md group-hover:shadow-lg transition-shadow">
        <BookCoverArt
          title={book.title}
          author={book.author}
          publishYear={book.publishYear}
          theme={book.coverTheme}
          motif={book.coverMotif}
          size="sm"
        />

        {/* Floating Physical Shelf Badge */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#24160F]/95 text-[#F3E5AB] text-[10px] sm:text-xs font-mono font-medium shadow-sm border border-[#C59B27]/60 backdrop-blur-xs">
            <MapPin className="w-2.5 h-2.5 text-[#C59B27]" />
            <span>{book.shelfCode}</span>
          </span>
        </div>
      </div>

      {/* Book Metadata - High Readability on Parchment */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Primary Category Tag */}
          <div className="mb-1.5 flex flex-wrap gap-1">
            <span className="inline-block px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-serif font-semibold bg-[#422515]/10 text-[#6B2A1E] border border-[#6B2A1E]/25">
              {book.categories[0]}
            </span>
          </div>

          {/* Book Title */}
          <h3
            className="text-xs sm:text-sm md:text-base font-serif font-bold text-[#23150D] leading-snug line-clamp-2 group-hover:text-[#7C2C1D] transition-colors"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {book.title}
          </h3>

          {/* Author */}
          <p className="mt-1 text-[11px] sm:text-xs font-serif text-[#5E4C3E] line-clamp-1 italic">
            {book.author}
          </p>
        </div>

        {/* Footer info: Year & Explore prompt */}
        <div className="mt-3 pt-2 border-t border-[#D9CDB6] flex items-center justify-between text-[10px] sm:text-xs font-serif text-[#786352]">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-[#9A7426]" />
            <span>{book.publishYear}</span>
          </span>
          <span className="text-[#9A7426] font-semibold group-hover:text-[#7C2C1D] flex items-center gap-0.5 transition-colors">
            <span>İncele</span>
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
          </span>
        </div>
      </div>
    </article>
  );
}
