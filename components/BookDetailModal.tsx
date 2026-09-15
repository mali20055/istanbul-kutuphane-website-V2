'use client';

import React, { useEffect } from 'react';
import { Book } from '@/lib/types';
import { BookCoverArt } from './BookCoverArt';
import {
  X,
  MapPin,
  Calendar,
  Building,
  Bookmark,
  FileText,
  Globe,
  Hash,
  ChevronLeft,
  ChevronRight,
  Quote,
} from 'lucide-react';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onPrevBook?: () => void;
  onNextBook?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function BookDetailModal({
  book,
  onClose,
  onPrevBook,
  onNextBook,
  hasPrev,
  hasNext,
}: BookDetailModalProps) {
  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrevBook && hasPrev) {
        onPrevBook();
      } else if (e.key === 'ArrowRight' && onNextBook && hasNext) {
        onNextBook();
      }
    };

    if (book) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [book, onClose, onPrevBook, onNextBook, hasPrev, hasNext]);

  if (!book) return null;

  return (
    <div
      id="book-detail-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-book-title"
    >
      <div
        id="book-detail-container"
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl border-2 border-[#D4AF37]/60 bg-[#FAF6EE] text-[#1F1610] shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Top Header Bar with Library Theme */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#1A0523] text-[#EDE4D0] border-b border-[#D4AF37]/40 select-none">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
            <span className="text-xs sm:text-sm font-serif tracking-wider text-[#D4AF37] uppercase">
              İstanbul Kitaplığı • Eser Detayı
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* Prev / Next controls */}
            {onPrevBook && (
              <button
                id="prev-book-btn"
                onClick={onPrevBook}
                disabled={!hasPrev}
                className="p-1.5 rounded hover:bg-white/10 text-[#D4AF37] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
                title="Önceki Eser"
                aria-label="Önceki Eser"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {onNextBook && (
              <button
                id="next-book-btn"
                onClick={onNextBook}
                disabled={!hasNext}
                className="p-1.5 rounded hover:bg-white/10 text-[#D4AF37] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
                title="Sonraki Eser"
                aria-label="Sonraki Eser"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <div className="w-[1px] h-5 bg-white/20 mx-1" />
            <button
              id="close-book-detail-btn"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/15 text-[#EDE4D0] hover:text-[#FFF7DE] transition-colors cursor-pointer"
              title="Kapat (Esc)"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content: Scriptorium Reader Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
          {/* Physical Library Shelf Locator Callout */}
          <div className="rounded-lg border-2 border-[#D4AF37]/50 bg-gradient-to-r from-[#290838] via-[#1E052D] to-[#290838] text-[#FFF7DE] p-3.5 sm:p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-[#D4AF37] font-serif font-semibold">
                  Fiziksel Kütüphane Konumu
                </div>
                <div className="text-sm sm:text-base font-serif font-bold text-white mt-0.5">
                  {book.shelfLocation}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-black/40 border border-[#D4AF37]/30 text-[#F3E5AB]">
                Yer No: {book.callNumber}
              </span>
            </div>
          </div>

          {/* Main Book Presentation: Cover + Metadata & Story */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
            {/* Left Column: Big Book Cover (4 cols on md) */}
            <div className="md:col-span-4 flex flex-col items-center">
              <div className="w-48 sm:w-56 md:w-full max-w-[260px] shadow-2xl rounded-lg overflow-hidden border border-[#D4AF37]/40">
                <BookCoverArt
                  title={book.title}
                  author={book.author}
                  publishYear={book.publishYear}
                  theme={book.coverTheme}
                  motif={book.coverMotif}
                  size="lg"
                />
              </div>

              {/* Quick Spec List Under Cover */}
              <div className="w-full mt-4 p-3 rounded-md bg-[#EFE8D8] border border-[#D9CEBA] text-xs font-serif text-[#5A4A3E] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#8C7A6B]">Sayfa Sayısı:</span>
                  <span className="font-semibold text-[#241813]">{book.pageCount} s.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8C7A6B]">Basım Dili:</span>
                  <span className="font-semibold text-[#241813]">{book.language}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8C7A6B]">ISBN:</span>
                  <span className="font-mono text-[11px] text-[#241813]">{book.isbn}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Title, Subtitle, Author, Categories, Description (8 cols on md) */}
            <div className="md:col-span-8 space-y-4">
              {/* Category Chips */}
              <div className="flex flex-wrap gap-1.5">
                {book.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-block px-2.5 py-1 rounded-md text-xs font-serif font-semibold bg-[#3B0E4E]/10 text-[#4A0E17] border border-[#4A0E17]/25"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Title & Subtitle */}
              <div>
                <h2
                  id="modal-book-title"
                  className="text-2xl sm:text-3xl font-serif font-bold text-[#14021F] leading-tight"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {book.title}
                </h2>
                {book.subtitle && (
                  <p className="mt-1 text-sm sm:text-base font-serif italic text-[#6B5A4E]">
                    {book.subtitle}
                  </p>
                )}
              </div>

              {/* Author & Publisher Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 border-y border-[#D9CEBA] text-sm font-serif">
                <div className="flex items-center gap-2 text-[#4A0E17]">
                  <Bookmark className="w-4 h-4 text-[#997D33] shrink-0" />
                  <div>
                    <span className="text-xs text-[#8C7A6B] block">Yazar / Hazırlayan</span>
                    <strong className="text-[#14021F] font-semibold">{book.author}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[#4A0E17]">
                  <Building className="w-4 h-4 text-[#997D33] shrink-0" />
                  <div>
                    <span className="text-xs text-[#8C7A6B] block">Yayınevi & Yıl</span>
                    <span className="text-[#14021F] font-semibold">
                      {book.publisher} • {book.publishYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notable Quote / Excerpt */}
              {book.excerpt && (
                <div className="relative rounded-md border-l-4 border-[#D4AF37] bg-[#F3ECE0] p-4 text-[#3D2C1E] italic text-sm font-serif leading-relaxed shadow-xs">
                  <Quote className="w-5 h-5 text-[#D4AF37] mb-1 opacity-70" />
                  <p>{book.excerpt}</p>
                </div>
              )}

              {/* 6-7 Sentences Deep Description (Primary Reading Section) */}
              <div className="pt-2">
                <h4 className="text-xs uppercase tracking-widest text-[#8C7A6B] font-serif font-bold mb-2">
                  Eser Hakkında & Kütüphane Notu
                </h4>
                <div className="text-sm sm:text-base font-serif text-[#241813] leading-relaxed space-y-3">
                  <p>{book.description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Actions */}
        <div className="px-4 sm:px-6 py-3 bg-[#EFE8D8] border-t border-[#D9CEBA] flex flex-wrap items-center justify-between gap-3 text-xs font-serif text-[#6B5A4E]">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3B0E4E]" />
            <span>Mekânda bu eseri incelemek için görevliden yardım alabilir veya belirtilen rafa geçebilirsiniz.</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-md bg-[#1A0523] text-[#F3E5AB] hover:bg-[#2A0845] font-serif font-semibold transition-colors cursor-pointer border border-[#D4AF37]/30"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
