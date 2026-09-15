'use client';

import React, { useState } from 'react';
import { Book, Category } from '@/lib/types';
import { CategoryChips } from './CategoryChips';
import { BookCard } from './BookCard';
import { BookCoverArt } from './BookCoverArt';
import {
  BookOpen,
  ArrowUpDown,
  LayoutGrid,
  Rows3,
  MapPin,
  Calendar,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';

interface CatalogPageViewProps {
  books: Book[];
  allBooksCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategories: Category[];
  onToggleCategory: (cat: Category) => void;
  onClearAllFilters: () => void;
  sortBy: 'default' | 'title-asc' | 'year-desc' | 'year-asc';
  onSortChange: (sort: 'default' | 'title-asc' | 'year-desc' | 'year-asc') => void;
  onSelectBook: (book: Book) => void;
}

export function CatalogPageView({
  books,
  allBooksCount,
  searchQuery,
  onSearchChange,
  selectedCategories,
  onToggleCategory,
  onClearAllFilters,
  sortBy,
  onSortChange,
  onSelectBook,
}: CatalogPageViewProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'shelf'>('grid');

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Page Header Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#C59B27]/30">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-[#C59B27]/40 bg-[#28180F] text-[#E5BC44] text-xs font-serif tracking-wider uppercase mb-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>Kütüphane Kataloğu</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-[#FFF7E8]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Dijital Raflar
          </h1>
          <p className="text-xs sm:text-sm font-serif text-[#D6C4A7] mt-1 max-w-xl">
            2200’den fazla İstanbul temalı eseri arayın, tematik kategorilere göre daraltın
            ve raftaki yer numarasını bulun.
          </p>
        </div>

        {/* View mode toggle & quick count */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="flex items-center rounded-lg bg-[#27170E] border border-[#C59B27]/35 p-1 text-xs font-serif">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#C59B27] text-[#190E06] font-semibold shadow-sm'
                  : 'text-[#D6C3A8] hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kart Görünümü</span>
            </button>
            <button
              onClick={() => setViewMode('shelf')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'shelf'
                  ? 'bg-[#C59B27] text-[#190E06] font-semibold shadow-sm'
                  : 'text-[#D6C3A8] hover:text-white'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ahşap Raf Görünümü</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Section */}
      <CategoryChips
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCategories={selectedCategories}
        onToggleCategory={onToggleCategory}
        onClearAllFilters={onClearAllFilters}
        filteredCount={books.length}
        totalCount={allBooksCount}
      />

      {/* Sort Bar & Filter Feedback */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-serif text-[#C59B27] bg-[#22140D]/80 px-4 py-2.5 rounded-lg border border-[#C59B27]/25">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#E5BC44]" />
          <span>
            Toplam <strong className="text-[#FFF7E8]">{books.length}</strong> eser listeleniyor
            {selectedCategories.length > 0 && ` (${selectedCategories.length} kategori seçili)`}
          </span>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#C59B27]" />
          <label htmlFor="sort-books-select" className="text-[#D6C4A7]">
            Sıralama:
          </label>
          <select
            id="sort-books-select"
            value={sortBy}
            onChange={(e) =>
              onSortChange(
                e.target.value as 'default' | 'title-asc' | 'year-desc' | 'year-asc'
              )
            }
            className="bg-[#2D1B11] text-[#FFF7E8] border border-[#C59B27]/40 rounded px-2.5 py-1 text-xs font-serif focus:outline-none focus:border-[#C59B27] cursor-pointer"
          >
            <option value="default">Küratör Seçimi</option>
            <option value="title-asc">Başlık (A-Z)</option>
            <option value="year-desc">Yayın Yılı (Yeni &rarr; Eski)</option>
            <option value="year-asc">Yayın Yılı (Eski &rarr; Yeni)</option>
          </select>
        </div>
      </div>

      {/* Results View */}
      {books.length > 0 ? (
        viewMode === 'grid' ? (
          /* Grid of Parchment Book Cards */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onSelect={onSelectBook} />
            ))}
          </div>
        ) : (
          /* Wooden Shelf Row View (Authentic Library Shelves) */
          <div className="space-y-4">
            {books.map((book) => (
              <div
                key={book.id}
                onClick={() => onSelectBook(book)}
                className="group relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg bg-[#25170E] hover:bg-[#321E14] border border-[#C59B27]/30 hover:border-[#C59B27] transition-all cursor-pointer shadow-md"
              >
                <div className="flex items-start sm:items-center gap-4">
                  {/* Mini Cover Spine */}
                  <div className="w-12 h-16 shrink-0 rounded overflow-hidden shadow">
                    <BookCoverArt
                      title={book.title}
                      author={book.author}
                      publishYear={book.publishYear}
                      theme={book.coverTheme}
                      motif={book.coverMotif}
                      size="sm"
                    />
                  </div>

                  {/* Title & Author */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1B1008] text-[#E5BC44] border border-[#C59B27]/40">
                        {book.shelfCode}
                      </span>
                      <span className="text-[11px] font-serif text-[#C59B27]">
                        {book.categories[0]}
                      </span>
                    </div>

                    <h3
                      className="text-sm sm:text-base font-serif font-bold text-[#FFF7E8] group-hover:text-[#E5BC44] transition-colors leading-tight"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {book.title}
                    </h3>
                    <p className="text-xs font-serif text-[#CDBCA2] mt-0.5">
                      {book.author} • {book.publishYear} • {book.publisher}
                    </p>
                  </div>
                </div>

                {/* Right Shelf Location Plate */}
                <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                  <div className="text-right hidden md:block">
                    <span className="block text-[11px] font-serif text-[#D6C4A7]">
                      {book.shelfLocation.split('•')[0]}
                    </span>
                    <span className="block text-[10px] font-mono text-[#E5BC44]">
                      {book.callNumber}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded bg-[#382114] group-hover:bg-[#C59B27] group-hover:text-[#180F08] text-[#F3E5AB] font-serif text-xs font-semibold border border-[#C59B27]/40 transition-colors">
                    İncele →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Empty State */
        <div className="rounded-xl border border-[#C59B27]/30 bg-[#22140D]/95 p-8 sm:p-12 text-center">
          <BookOpen className="w-12 h-12 text-[#C59B27]/60 mx-auto mb-3" />
          <h3
            className="text-xl font-serif font-bold text-[#FFF7E8]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Aradığınız Kriterlere Uygun Eser Bulunamadı
          </h3>
          <p className="mt-2 text-sm text-[#D6C4A7] font-serif max-w-md mx-auto">
            Arama sözcüğünü sadeleştirerek (örneğin &quot;Bizans&quot;, &quot;Galata&quot;, &quot;Yalı&quot;) tekrar deneyebilir
            veya kategori filtrelerini temizleyebilirsiniz.
          </p>
          <button
            onClick={onClearAllFilters}
            className="mt-5 px-5 py-2 rounded font-serif text-xs sm:text-sm font-semibold text-[#1B0F08] bg-[#C59B27] hover:bg-[#D8AB30] transition-colors cursor-pointer"
          >
            Tüm Filtreleri Temizle
          </button>
        </div>
      )}
    </div>
  );
}
