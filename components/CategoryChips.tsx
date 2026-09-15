'use client';

import React from 'react';
import { Category } from '@/lib/types';
import { ALL_CATEGORIES } from '@/lib/data';
import { Search, X, SlidersHorizontal, Check } from 'lucide-react';

interface CategoryChipsProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategories: Category[];
  onToggleCategory: (category: Category) => void;
  onClearAllFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export function CategoryChips({
  searchQuery,
  onSearchChange,
  selectedCategories,
  onToggleCategory,
  onClearAllFilters,
  filteredCount,
  totalCount,
}: CategoryChipsProps) {
  const hasActiveFilters = selectedCategories.length > 0 || searchQuery.trim().length > 0;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 mb-8 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <div className="relative flex items-center rounded-lg border-2 border-[#C59B27]/40 bg-[#24160E]/95 shadow-lg backdrop-blur-md focus-within:border-[#C59B27] focus-within:ring-2 focus-within:ring-[#C59B27]/20 transition-all duration-200">
          <div className="pl-4 pr-2 text-[#C59B27]" aria-hidden="true">
            <Search className="w-5 h-5" />
          </div>
          <input
            id="book-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Kitap başlığı, yazar, yayınevi veya semt ara... (Örn: Bizans, Yalı, Galata)"
            className="w-full py-3.5 pr-10 bg-transparent text-[#FDF6E9] placeholder-[#C59B27]/60 font-serif text-base sm:text-lg focus:outline-none"
          />
          {searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => onSearchChange('')}
              className="absolute right-3 p-1.5 rounded-full text-[#C59B27]/80 hover:text-[#FFF7DE] hover:bg-white/10 transition-colors cursor-pointer"
              title="Aramayı temizle"
              aria-label="Aramayı temizle"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Chips Container */}
      <div className="rounded-lg border border-[#C59B27]/30 bg-[#22150E]/90 p-3 sm:p-4 backdrop-blur-sm shadow-md">
        <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#C59B27]/20">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-serif font-semibold text-[#C59B27] tracking-wider uppercase">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Kategori Filtreleri</span>
            <span className="text-[#EDE0CD]/60 font-normal normal-case">
              (Birden fazla seçilebilir)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-serif text-[#C59B27]">
              <strong className="text-[#FFF7DE] font-semibold">{filteredCount}</strong> / {totalCount} Eser
            </span>
            {hasActiveFilters && (
              <button
                id="reset-all-filters-btn"
                onClick={onClearAllFilters}
                className="text-xs font-serif text-[#F8ECC2] hover:text-white underline underline-offset-2 px-2.5 py-1 rounded bg-[#682A1C]/80 border border-[#C59B27]/40 hover:bg-[#7D3222] transition-all cursor-pointer"
              >
                Filtreleri Sıfırla
              </button>
            )}
          </div>
        </div>

        {/* The 22 Categories as Touch-Friendly Chips */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2 max-h-56 sm:max-h-none overflow-y-auto sm:overflow-visible pr-1 sm:pr-0">
          {ALL_CATEGORIES.map((category) => {
            const isSelected = selectedCategories.includes(category);
            return (
              <button
                key={category}
                id={`filter-chip-${category.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => onToggleCategory(category)}
                className={`group min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-md font-serif text-xs sm:text-sm transition-all duration-200 flex items-center gap-1.5 cursor-pointer select-none border ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1E1107] font-semibold border-[#FFF7DE] shadow-[0_2px_10px_rgba(197,155,39,0.35)] scale-[1.02]'
                    : 'bg-[#2E1D13] hover:bg-[#3D271B] text-[#EFE2CF] border-[#C59B27]/25 hover:border-[#C59B27]/50 active:scale-[0.98]'
                }`}
                aria-pressed={isSelected}
              >
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#1E1107] stroke-[2.5]" />
                )}
                <span>{category}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
