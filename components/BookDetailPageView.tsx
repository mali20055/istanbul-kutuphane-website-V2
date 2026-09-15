'use client';

import React from 'react';
import { Book } from '@/lib/types';
import { BookCoverArt } from './BookCoverArt';
import { ByzantineDivider } from './ByzantineDecor';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar,
  Layers,
  Globe2,
  Barcode,
  BookOpen,
  Compass,
  Bookmark,
  Building2,
} from 'lucide-react';

interface BookDetailPageViewProps {
  book: Book;
  onBackToCatalog: () => void;
  onGoToFloorPlan: (shelfCode: string) => void;
  onSelectBook: (book: Book) => void;
  onPrevBook?: () => void;
  onNextBook?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  similarBooks: Book[];
}

export function BookDetailPageView({
  book,
  onBackToCatalog,
  onGoToFloorPlan,
  onSelectBook,
  onPrevBook,
  onNextBook,
  hasPrev = false,
  hasNext = false,
  similarBooks,
}: BookDetailPageViewProps) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Top Bar: Back & Next/Prev Controls */}
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#C59B27]/30">
        <button
          id="detail-back-to-catalog-btn"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#25170E] hover:bg-[#382215] border border-[#C59B27]/40 text-[#F3E5AB] text-xs sm:text-sm font-serif font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C59B27]" />
          <span>← Dijital Raflara Geri Dön</span>
        </button>

        {/* Next / Prev book pagination */}
        <div className="flex items-center gap-1.5 text-xs font-serif text-[#C59B27]">
          <button
            id="detail-prev-book-btn"
            onClick={onPrevBook}
            disabled={!hasPrev}
            className={`p-1.5 rounded bg-[#25170E] border border-[#C59B27]/30 ${
              hasPrev
                ? 'text-[#F3E5AB] hover:bg-[#382215] cursor-pointer'
                : 'text-neutral-600 opacity-40 cursor-not-allowed'
            }`}
            title="Önceki Eser"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline px-1">Ciltler Arası Geçiş</span>
          <button
            id="detail-next-book-btn"
            onClick={onNextBook}
            disabled={!hasNext}
            className={`p-1.5 rounded bg-[#25170E] border border-[#C59B27]/30 ${
              hasNext
                ? 'text-[#F3E5AB] hover:bg-[#382215] cursor-pointer'
                : 'text-neutral-600 opacity-40 cursor-not-allowed'
            }`}
            title="Sonraki Eser"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Book Detail Canvas */}
      <div className="rounded-xl border-2 border-[#C59B27]/45 bg-[#25160E] p-5 sm:p-8 md:p-10 shadow-2xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column: Big Leather Bound Book Cover (4 cols) */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[280px] shadow-[0_15px_40px_rgba(0,0,0,0.8)] rounded-lg overflow-hidden border border-[#C59B27]/40">
              <BookCoverArt
                title={book.title}
                author={book.author}
                publishYear={book.publishYear}
                theme={book.coverTheme}
                motif={book.coverMotif}
                size="lg"
              />
            </div>

            {/* Quick Shelf Code Plaque under book */}
            <div className="mt-4 w-full max-w-[280px] p-3 rounded-lg bg-[#1B0F08] border border-[#C59B27]/40 text-center">
              <span className="block text-[10px] font-serif text-[#C59B27] uppercase tracking-widest">
                Fiziksel Kütüphane Adresi
              </span>
              <span className="block text-sm font-mono font-bold text-[#FFF7E8] mt-0.5">
                {book.shelfCode}
              </span>
              <span className="block text-xs font-serif text-[#D6C4A7] mt-0.5">
                {book.shelfLocation}
              </span>
              <button
                onClick={() => onGoToFloorPlan(book.shelfCode)}
                className="mt-2.5 w-full py-1.5 rounded font-serif text-xs font-medium text-[#1A0E06] bg-[#C59B27] hover:bg-[#D8AB30] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#1A0E06]" />
                <span>Mekân Planında Konumu Gör</span>
              </button>
            </div>
          </div>

          {/* Right Column: Title, Metadata, Excerpt & Context (7 cols) */}
          <div className="md:col-span-7 space-y-5 text-left">
            {/* Category Badges */}
            <div className="flex flex-wrap gap-1.5">
              {book.categories.map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-0.5 rounded text-xs font-serif font-medium bg-[#3A2215] text-[#F3E5AB] border border-[#C59B27]/30"
                >
                  {cat}
                </span>
              ))}
            </div>

            {/* Title & Subtitle */}
            <div>
              <h1
                className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-[#FFF7E8] leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="mt-2 text-sm sm:text-base font-serif text-[#D6C4A7] italic">
                  {book.subtitle}
                </p>
              )}
            </div>

            {/* Author and Publisher Info */}
            <div className="pt-2 border-t border-[#C59B27]/25 text-sm font-serif">
              <p className="text-[#C59B27]">
                Yazar / Hazırlayan:{' '}
                <strong className="text-[#FFF7E8] text-base">{book.author}</strong>
              </p>
              <p className="text-[#D6C4A7] mt-0.5">
                Yayınevi: <span className="text-[#FFF7E8]">{book.publisher}</span> ({book.publishYear})
              </p>
            </div>

            {/* Bibliographic Details Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-lg bg-[#1D1009] border border-[#C59B27]/30 text-xs font-serif">
              <div>
                <span className="block text-[#C59B27] text-[10px] uppercase">Basım Yılı</span>
                <span className="text-[#FFF7E8] font-bold">{book.publishYear}</span>
              </div>
              <div>
                <span className="block text-[#C59B27] text-[10px] uppercase">Sayfa Sayısı</span>
                <span className="text-[#FFF7E8] font-bold">{book.pageCount} Sayfa</span>
              </div>
              <div>
                <span className="block text-[#C59B27] text-[10px] uppercase">Yer Numarası</span>
                <span className="text-[#E5BC44] font-mono text-[11px] font-semibold">{book.callNumber}</span>
              </div>
              <div>
                <span className="block text-[#C59B27] text-[10px] uppercase">Dil</span>
                <span className="text-[#FFF7E8] truncate block">{book.language.split(' ')[0]}</span>
              </div>
            </div>

            {/* Excerpt if present */}
            {book.excerpt && (
              <div className="relative p-4 rounded-lg bg-[#FAF5EB] text-[#24150D] border-l-4 border-[#C59B27] shadow-inner">
                <span className="text-[10px] font-serif uppercase tracking-widest text-[#7D3422] block mb-1 font-semibold">
                  Eserden Pasaj
                </span>
                <p className="text-xs sm:text-sm font-serif italic leading-relaxed">
                  {book.excerpt}
                </p>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-serif uppercase tracking-widest text-[#C59B27] font-semibold">
                Koleksiyon Notu ve İçerik Özeti
              </h3>
              <p className="text-xs sm:text-sm md:text-base font-serif text-[#EBE0CD] leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* ISBN and Citation info */}
            <div className="pt-3 border-t border-[#C59B27]/25 text-[11px] font-serif text-[#A89680] flex flex-wrap items-center justify-between gap-2">
              <span>ISBN: {book.isbn}</span>
              <span>Dersaadet Araştırma Kütüphanesi Arşivi</span>
            </div>
          </div>
        </div>

        {/* Similar / Neighboring Books on this shelf */}
        {similarBooks.length > 0 && (
          <div className="pt-6 border-t border-[#C59B27]/30 space-y-3">
            <div className="flex items-center justify-between">
              <h3
                className="text-lg font-serif font-bold text-[#FFF7E8]"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                Bu Rafta / Benzer Konuda Bulunan Diğer Ciltler
              </h3>
              <span className="text-xs font-serif text-[#C59B27]">
                {book.shelfCode} Yakınları
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {similarBooks.slice(0, 4).map((simBook) => (
                <div
                  key={simBook.id}
                  onClick={() => onSelectBook(simBook)}
                  className="p-2.5 rounded bg-[#1F120A] hover:bg-[#2C1A0E] border border-[#C59B27]/25 hover:border-[#C59B27] transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[9px] font-mono text-[#E5BC44] block mb-0.5">
                      {simBook.shelfCode}
                    </span>
                    <h4
                      className="text-xs font-serif font-bold text-[#FFF7E8] group-hover:text-[#E5BC44] line-clamp-2 leading-snug"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {simBook.title}
                    </h4>
                    <p className="text-[10px] font-serif text-[#CDBCA2] mt-0.5 line-clamp-1 italic">
                      {simBook.author}
                    </p>
                  </div>
                  <span className="text-[10px] font-serif text-[#C59B27] mt-2 block group-hover:text-white">
                    İncele →
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
