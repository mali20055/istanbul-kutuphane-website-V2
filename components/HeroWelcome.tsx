'use client';

import React from 'react';
import { ByzantineDivider, ByzantineCorner, ImperialSeal } from './ByzantineDecor';
import { Compass, BookOpen, MapPin, Sparkles } from 'lucide-react';

interface HeroWelcomeProps {
  onExploreClick: () => void;
  totalBooksCount?: number;
}

export function HeroWelcome({ onExploreClick, totalBooksCount = 2200 }: HeroWelcomeProps) {
  return (
    <header className="relative w-full max-w-5xl mx-auto pt-6 pb-12 px-4 sm:px-6">
      {/* Byzantine Iconographic Frame Container */}
      <div className="relative overflow-hidden rounded-xl border-2 border-[#D4AF37]/50 bg-gradient-to-b from-[#250730]/95 via-[#1a0523]/95 to-[#120317]/95 p-6 sm:p-10 md:p-14 shadow-[0_10px_40px_rgba(0,0,0,0.7)] backdrop-blur-md">
        {/* Four Byzantine corner ornaments */}
        <ByzantineCorner position="tl" />
        <ByzantineCorner position="tr" />
        <ByzantineCorner position="bl" />
        <ByzantineCorner position="br" />

        {/* Subtle decorative inner border */}
        <div className="absolute inset-2 sm:inset-3 border border-[#D4AF37]/20 rounded-lg pointer-events-none" />

        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#D4AF37]/40 bg-[#350d44]/70 text-[#E5C158] text-xs font-serif tracking-wider shadow-inner">
            <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Mekân İçi Dijital Raf Keşfi</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#0D3B47]/60 bg-[#0A262E]/70 text-[#9FD3C7] text-xs font-serif tracking-wider">
            <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Konstantinopolis • Dersaadet • İstanbul</span>
          </div>
        </div>

        {/* Imperial Seal */}
        <div className="text-center mb-4 relative z-10">
          <ImperialSeal />
        </div>

        {/* Main Heading & Typography */}
        <div className="text-center relative z-10 max-w-3xl mx-auto">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-[#FFF7DE] tracking-tight leading-[1.15]"
            style={{ fontFamily: 'var(--font-cormorant), var(--font-cinzel), serif' }}
          >
            İstanbul Kitaplığı
          </h1>
          <p className="mt-2 text-lg sm:text-xl md:text-2xl text-[#D4AF37] font-serif italic tracking-wide">
            {totalBooksCount.toLocaleString('tr-TR')}’den Fazla Kitap, Yüzyıllar Boyunca İstanbul’un Hikâyesi
          </p>

          <ByzantineDivider className="my-5" />

          {/* Description */}
          <p className="text-[#EDE4D0]/90 text-sm sm:text-base md:text-lg leading-relaxed font-serif max-w-2xl mx-auto">
            Kütüphanemizin fiziksel raflarında sergilenen bin yıllık Bizans ve Osmanlı mirasını,
            nadir semt monografilerini ve kentin kayıp anıtlarını elinizdeki ekrandan keşfedin.
            Merak ettiğiniz eseri bulun, içerik detaylarını inceleyin ve mekândaki tam raf konumuna hemen ulaşın.
          </p>

          {/* Key Stat Pills */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-lg mx-auto mt-6 pt-4 border-t border-[#D4AF37]/20 text-center">
            <div className="p-2 rounded bg-[#1e0527]/60 border border-[#D4AF37]/20">
              <div className="text-lg sm:text-xl font-serif font-bold text-[#E5C158]">2200+</div>
              <div className="text-[11px] sm:text-xs text-[#C5A059]/80 font-serif">İstanbul Eseri</div>
            </div>
            <div className="p-2 rounded bg-[#1e0527]/60 border border-[#D4AF37]/20">
              <div className="text-lg sm:text-xl font-serif font-bold text-[#E5C158]">22</div>
              <div className="text-[11px] sm:text-xs text-[#C5A059]/80 font-serif">Tematik Kategori</div>
            </div>
            <div className="p-2 rounded bg-[#1e0527]/60 border border-[#D4AF37]/20">
              <div className="text-lg sm:text-xl font-serif font-bold text-[#E5C158]">Raf Rehberi</div>
              <div className="text-[11px] sm:text-xs text-[#C5A059]/80 font-serif">Mekân İçi Konum</div>
            </div>
          </div>

          {/* Prominent CTA Button */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="explore-collection-btn"
              onClick={onExploreClick}
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg font-serif text-base sm:text-lg font-semibold tracking-wide text-[#1A0523] bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] hover:from-[#E5C158] hover:via-[#FFF0BD] hover:to-[#D4AF37] active:scale-[0.98] transition-all duration-200 shadow-[0_4px_25px_rgba(212,175,55,0.4)] border border-[#FFF0BD]/60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-[#1A0523]" />
              <span>Koleksiyona Göz At</span>
              <Sparkles className="w-4 h-4 text-[#1A0523]/80" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
