'use client';

import React from 'react';
import { ActivePage } from '@/lib/types';
import { BookOpen, Compass, Home, MapPin, Bookmark, Sparkles } from 'lucide-react';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  selectedBookTitle?: string;
  hasSelectedBook?: boolean;
}

export function Navbar({
  activePage,
  onNavigate,
  selectedBookTitle,
  hasSelectedBook,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#C59B27]/40 bg-[#1D1109]/95 backdrop-blur-md shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
        {/* Brand / Logo */}
        <button
          id="nav-brand-btn"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left group cursor-pointer focus:outline-none"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md border border-[#C59B27]/60 bg-[#2C1A10] flex items-center justify-center text-[#E5BC44] shadow-inner group-hover:border-[#E5BC44] transition-colors">
            <BookOpen className="w-5 h-5 text-[#C59B27]" />
          </div>
          <div>
            <span
              className="block text-base sm:text-lg font-serif font-bold text-[#F8EED8] tracking-tight leading-tight group-hover:text-[#E5BC44] transition-colors"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              İstanbul Kitaplığı
            </span>
            <span className="block text-[10px] sm:text-xs font-serif text-[#C59B27]/90 tracking-wider uppercase">
              Mekân İçi Dijital Raf
            </span>
          </div>
        </button>

        {/* Desktop Page Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-lg bg-[#27170E] border border-[#C59B27]/30">
          <button
            id="nav-tab-home"
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-md font-serif text-xs lg:text-sm font-medium transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              activePage === 'home'
                ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1D1107] font-semibold shadow-sm'
                : 'text-[#E8DAC2] hover:text-white hover:bg-[#382114]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Giriş & Rehber</span>
          </button>

          <button
            id="nav-tab-catalog"
            onClick={() => onNavigate('catalog')}
            className={`px-3 py-1.5 rounded-md font-serif text-xs lg:text-sm font-medium transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              activePage === 'catalog'
                ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1D1107] font-semibold shadow-sm'
                : 'text-[#E8DAC2] hover:text-white hover:bg-[#382114]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Dijital Raflar</span>
          </button>

          <button
            id="nav-tab-ai-search"
            onClick={() => onNavigate('ai-search')}
            className={`px-3 py-1.5 rounded-md font-serif text-xs lg:text-sm font-medium transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              activePage === 'ai-search'
                ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1D1107] font-semibold shadow-sm'
                : 'text-[#E5BC44] hover:text-white hover:bg-[#382114]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#E5BC44]" />
            <span>Kütüphane Kâtibi (AI)</span>
          </button>

          <button
            id="nav-tab-map"
            onClick={() => onNavigate('map')}
            className={`px-3 py-1.5 rounded-md font-serif text-xs lg:text-sm font-medium transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              activePage === 'map'
                ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1D1107] font-semibold shadow-sm'
                : 'text-[#E8DAC2] hover:text-white hover:bg-[#382114]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Mekân & Raf Planı</span>
          </button>

          {hasSelectedBook && (
            <button
              id="nav-tab-detail"
              onClick={() => onNavigate('detail')}
              className={`px-3 py-1.5 rounded-md font-serif text-xs lg:text-sm font-medium transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                activePage === 'detail'
                  ? 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1D1107] font-semibold shadow-sm'
                  : 'text-[#E8DAC2] hover:text-white hover:bg-[#382114]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span className="max-w-[120px] truncate">
                {selectedBookTitle ? selectedBookTitle : 'Kitap Künyesi'}
              </span>
            </button>
          )}
        </nav>

        {/* Right Info: Library Badge */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded border border-[#C59B27]/40 bg-[#28180F] text-[#E5BC44] text-xs font-serif">
            <MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>2200+ Cilt Açık</span>
          </div>

          <button
            id="nav-mobile-ai-cta"
            onClick={() => onNavigate('ai-search')}
            className="md:hidden px-2.5 py-1.5 rounded font-serif text-xs font-semibold bg-[#C59B27] text-[#1E1107] flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#1E1107]" />
            <span>Kâtibe Sor</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Fixed Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[#C59B27]/40 bg-[#1A0E08]/98 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl">
        <button
          id="mobile-nav-home"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center p-1.5 rounded text-[11px] font-serif transition-colors ${
            activePage === 'home'
              ? 'text-[#E5BC44] font-bold'
              : 'text-[#C5B396] hover:text-white'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Giriş</span>
        </button>

        <button
          id="mobile-nav-catalog"
          onClick={() => onNavigate('catalog')}
          className={`flex flex-col items-center justify-center p-1.5 rounded text-[11px] font-serif transition-colors ${
            activePage === 'catalog'
              ? 'text-[#E5BC44] font-bold'
              : 'text-[#C5B396] hover:text-white'
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span>Raflar</span>
        </button>

        <button
          id="mobile-nav-ai-search"
          onClick={() => onNavigate('ai-search')}
          className={`flex flex-col items-center justify-center p-1.5 rounded text-[11px] font-serif transition-colors ${
            activePage === 'ai-search'
              ? 'text-[#E5BC44] font-bold'
              : 'text-[#E5BC44]/80 hover:text-white'
          }`}
        >
          <Sparkles className="w-5 h-5 mb-0.5 text-[#E5BC44]" />
          <span>Kâtip (AI)</span>
        </button>

        <button
          id="mobile-nav-map"
          onClick={() => onNavigate('map')}
          className={`flex flex-col items-center justify-center p-1.5 rounded text-[11px] font-serif transition-colors ${
            activePage === 'map'
              ? 'text-[#E5BC44] font-bold'
              : 'text-[#C5B396] hover:text-white'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span>Plan & Raf</span>
        </button>

        {hasSelectedBook && (
          <button
            id="mobile-nav-detail"
            onClick={() => onNavigate('detail')}
            className={`flex flex-col items-center justify-center p-1.5 rounded text-[11px] font-serif transition-colors ${
              activePage === 'detail'
                ? 'text-[#E5BC44] font-bold'
                : 'text-[#C5B396] hover:text-white'
            }`}
          >
            <Bookmark className="w-5 h-5 mb-0.5" />
            <span>Künye</span>
          </button>
        )}
      </nav>
    </header>
  );
}
