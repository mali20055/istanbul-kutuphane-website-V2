'use client';

import React from 'react';
import { Book, Category } from '@/lib/types';
import { ByzantineDivider, ByzantineCorner, ImperialSeal } from './ByzantineDecor';
import { BookCoverArt } from './BookCoverArt';
import { BookOpen, Compass, Search, MapPin, Sparkles, ArrowRight, Bookmark, Library } from 'lucide-react';

interface HomePageViewProps {
  onGoToCatalog: (category?: Category) => void;
  onGoToMap: (shelfCode?: string) => void;
  onGoToAiSearch?: () => void;
  onSelectBook: (book: Book) => void;
  featuredBook: Book;
  totalBooksCount?: number;
}

export function HomePageView({
  onGoToCatalog,
  onGoToMap,
  onGoToAiSearch,
  onSelectBook,
  featuredBook,
  totalBooksCount = 2200,
}: HomePageViewProps) {
  // Curated thematic collection hubs
  const thematicHubs: {
    category: Category;
    title: string;
    description: string;
    shelfTag: string;
  }[] = [
    {
      category: 'Bizans Dönemi',
      title: 'Bizans & Sur İçi',
      description: 'Byzantion’dan 1453’e saray törenleri, mozaikler ve anıtsal su kemerleri.',
      shelfTag: 'Ana Salon • Koridor 1',
    },
    {
      category: 'Osmanlı Dönemi',
      title: 'Payitaht & Divan',
      description: 'Dersaadet vakfiyeleri, fermanlar, saray teşrifatı ve gündelik Osmanlı yaşamı.',
      shelfTag: 'Ana Salon • Koridor 2',
    },
    {
      category: 'Semt Tarihi',
      title: 'Boğaziçi & Yalılar',
      description: 'Ahşap sahilhaneler, mehtap sefaları, Boğaz köyleri ve cumba estetiği.',
      shelfTag: 'Doğu Kanadı • B Rafları',
    },
    {
      category: 'Azınlıklar',
      title: 'Galata & Levanten Dünyası',
      description: 'Ceneviz mirası, Pera elçilikleri, pasajlar ve çok kültürlü Haliç hatırası.',
      shelfTag: 'Batı Kanadı • C Rafları',
    },
    {
      category: 'Çarşı ve Ticaret',
      title: 'Kapalıçarşı & Loncalar',
      description: 'Bedestenlerin dört yüz yılı, ahilik ahlakı ve Akdeniz kervan kavşağı.',
      shelfTag: 'Güney Kanadı • D Rafları',
    },
    {
      category: 'Fotoğraf',
      title: 'Nadir Albümler & Panoramalar',
      description: '19. yüzyıl körüklü vizörlerinden cam negatiflere Dersaadet manzaraları.',
      shelfTag: 'Özel Salon • F Masası',
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* 1. Hero Entrance: Welcome to Physical Library Screen */}
      <section className="relative overflow-hidden rounded-xl border-2 border-[#C59B27]/50 bg-gradient-to-b from-[#2E1C12]/95 via-[#23150D]/95 to-[#190E08]/95 p-6 sm:p-10 md:p-12 shadow-[0_12px_45px_rgba(0,0,0,0.8)] backdrop-blur-md">
        <ByzantineCorner position="tl" />
        <ByzantineCorner position="tr" />
        <ByzantineCorner position="bl" />
        <ByzantineCorner position="br" />

        {/* Decorative Inner Golden Thread */}
        <div className="absolute inset-2 sm:inset-3 border border-[#C59B27]/20 rounded-lg pointer-events-none" />

        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C59B27]/40 bg-[#3E2517]/80 text-[#F5E2B3] text-xs font-serif tracking-wider shadow-inner">
            <MapPin className="w-3.5 h-3.5 text-[#E5BC44]" />
            <span>Mekân İçi Ziyaretçi Portalı</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#8C5E28]/40 bg-[#24150D]/80 text-[#E5BC44] text-xs font-serif tracking-wider">
            <Compass className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>Konstantinopolis • Dersaadet • İstanbul</span>
          </div>
        </div>

        {/* Library Medallion Seal */}
        <div className="text-center mb-4 relative z-10">
          <ImperialSeal />
        </div>

        {/* Headline */}
        <div className="text-center relative z-10 max-w-3xl mx-auto">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-[#FFF7E8] tracking-tight leading-[1.12]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            İstanbul Kitaplığı
          </h1>
          <p className="mt-2 text-lg sm:text-xl md:text-2xl text-[#E5BC44] font-serif italic tracking-wide">
            {totalBooksCount.toLocaleString('tr-TR')}’den Fazla Cilt, Yüzyılların Kadim Hafızası
          </p>

          <ByzantineDivider className="my-5" />

          <p className="text-[#EDE0CC]/90 text-sm sm:text-base md:text-lg leading-relaxed font-serif max-w-2xl mx-auto">
            Kütüphanemizin ahşap raflarında korunan bin yıllık Bizans ve Osmanlı mirasını,
            nadir semt monografilerini ve kentin kaybolan anıtlarını elinizdeki ekrandan inceleyin.
            Aradığınız cildi bulun, fiziksel raf numarasını öğrenin ve doğrudan ilgili salona yönelin.
          </p>

          {/* Quick Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              id="home-open-catalog-btn"
              onClick={() => onGoToCatalog()}
              className="w-full sm:w-auto px-7 py-3.5 rounded-lg font-serif text-base sm:text-lg font-semibold tracking-wide text-[#1A0E06] bg-gradient-to-r from-[#D8AB30] via-[#F3DE9A] to-[#C59B27] hover:from-[#E5BC44] hover:to-[#B68C1C] active:scale-[0.98] transition-all duration-200 shadow-[0_4px_25px_rgba(197,155,39,0.35)] border border-[#FFF0BD]/60 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-[#1A0E06]" />
              <span>Dijital Rafları Tara</span>
              <ArrowRight className="w-4 h-4 text-[#1A0E06]" />
            </button>

            {onGoToAiSearch && (
              <button
                id="home-open-ai-search-btn"
                onClick={onGoToAiSearch}
                className="w-full sm:w-auto px-6 py-3.5 rounded-lg font-serif text-sm sm:text-base font-semibold tracking-wide text-[#FDF6E2] bg-[#3B2315] hover:bg-[#4E2F1C] border-2 border-[#C59B27]/60 hover:border-[#E5BC44] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Sparkles className="w-4 h-4 text-[#E5BC44]" />
                <span>Kütüphane Kâtibi (AI Keşif)</span>
              </button>
            )}

            <button
              id="home-open-floorplan-btn"
              onClick={() => onGoToMap()}
              className="w-full sm:w-auto px-5 py-3.5 rounded-lg font-serif text-sm sm:text-base font-medium tracking-wide text-[#F3E5AB] bg-[#24160E] hover:bg-[#321F14] border border-[#C59B27]/40 hover:border-[#C59B27] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Compass className="w-4 h-4 text-[#C59B27]" />
              <span>Mekân Planı</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. How to use in physical library guide */}
      <section className="rounded-xl border border-[#C59B27]/30 bg-[#22140D]/90 p-5 sm:p-8 backdrop-blur-sm shadow-md">
        <div className="flex items-center gap-2 text-xs font-serif font-semibold text-[#C59B27] tracking-widest uppercase mb-1">
          <Library className="w-4 h-4" />
          <span>Ziyaretçi Kılavuzu</span>
        </div>
        <h2
          className="text-xl sm:text-2xl font-serif font-bold text-[#FFF7E8]"
          style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
        >
          Kütüphanede Eser Nasıl Bulunur?
        </h2>
        <p className="text-xs sm:text-sm text-[#D6C4A7] font-serif mt-1 mb-6">
          Fiziksel mekânda gezinirken aradığınız cilde 3 basit adımda ulaşabilirsiniz:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-[#2D1B11] border border-[#C59B27]/25 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-full bg-[#422819] border border-[#C59B27]/50 text-[#E5BC44] flex items-center justify-center font-serif font-bold text-sm mb-3">
                1
              </div>
              <h3 className="text-base font-serif font-bold text-[#F8EED8] mb-1">
                Katalogdan Arayın
              </h3>
              <p className="text-xs sm:text-sm font-serif text-[#CDBCA2] leading-relaxed">
                İlgilendiğiniz konuyu, yazarı veya semti arama çubuğuna yazın ya da 22 tematik kategori çipinden filtreleyin.
              </p>
            </div>
            <button
              onClick={() => onGoToCatalog()}
              className="mt-4 text-xs font-serif text-[#E5BC44] hover:underline flex items-center gap-1 text-left cursor-pointer"
            >
              <span>Kataloğa git</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="p-4 rounded-lg bg-[#2D1B11] border border-[#C59B27]/25 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-full bg-[#422819] border border-[#C59B27]/50 text-[#E5BC44] flex items-center justify-center font-serif font-bold text-sm mb-3">
                2
              </div>
              <h3 className="text-base font-serif font-bold text-[#F8EED8] mb-1">
                Raf Kodunu Not Edin
              </h3>
              <p className="text-xs sm:text-sm font-serif text-[#CDBCA2] leading-relaxed">
                Kitap künyesindeki pirinç levhada yer alan Salon ve Raf Kodunu (Örn: Raf A-03, Raf B-12) ekrandan kontrol edin.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1C1008] border border-[#C59B27]/40 text-[#F3E5AB] font-mono text-xs">
              <MapPin className="w-3 h-3 text-[#C59B27]" />
              <span>Örn: Raf B-12 (Doğu Kanadı)</span>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#2D1B11] border border-[#C59B27]/25 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-full bg-[#422819] border border-[#C59B27]/50 text-[#E5BC44] flex items-center justify-center font-serif font-bold text-sm mb-3">
                3
              </div>
              <h3 className="text-base font-serif font-bold text-[#F8EED8] mb-1">
                Fiziksel Raftan Alın
              </h3>
              <p className="text-xs sm:text-sm font-serif text-[#CDBCA2] leading-relaxed">
                Mekân planındaki yönlendirmeleri izleyerek salona geçin ve ahşap raftaki cildi okuma masanıza alın.
              </p>
            </div>
            <button
              onClick={() => onGoToMap()}
              className="mt-4 text-xs font-serif text-[#E5BC44] hover:underline flex items-center gap-1 text-left cursor-pointer"
            >
              <span>Salon planını aç</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Featured Book of the Day Showcase */}
      {featuredBook && (
        <section className="relative overflow-hidden rounded-xl border-2 border-[#C59B27]/45 bg-[#25160E] p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#C59B27]/25">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E5BC44]" />
              <span className="text-xs sm:text-sm font-serif font-semibold text-[#E5BC44] uppercase tracking-wider">
                Günün Öne Çıkan Eseri
              </span>
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#1B0F08] border border-[#C59B27]/40 text-[#F3E5AB]">
              {featuredBook.shelfCode}
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
            {/* Book Cover Visual */}
            <div
              onClick={() => onSelectBook(featuredBook)}
              className="shrink-0 cursor-pointer group"
            >
              <div className="relative shadow-2xl rounded overflow-hidden group-hover:scale-[1.03] transition-transform duration-300">
                <BookCoverArt
                  title={featuredBook.title}
                  author={featuredBook.author}
                  publishYear={featuredBook.publishYear}
                  theme={featuredBook.coverTheme}
                  motif={featuredBook.coverMotif}
                  size="md"
                />
              </div>
            </div>

            {/* Book Metadata & Excerpt */}
            <div className="flex-1 text-left">
              <div className="flex flex-wrap gap-1.5 mb-2">
                {featuredBook.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 py-0.5 rounded text-[11px] font-serif bg-[#3D2517] text-[#F3E5AB] border border-[#C59B27]/30"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <h3
                onClick={() => onSelectBook(featuredBook)}
                className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-[#FFF7E8] leading-snug hover:text-[#E5BC44] cursor-pointer transition-colors"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {featuredBook.title}
              </h3>

              {featuredBook.subtitle && (
                <p className="mt-1 text-xs sm:text-sm font-serif text-[#D6C3A6] italic">
                  {featuredBook.subtitle}
                </p>
              )}

              <p className="mt-2 text-sm font-serif text-[#C59B27]">
                Yazar: <span className="text-[#FFF7E8] font-semibold">{featuredBook.author}</span> • {featuredBook.publishYear}
              </p>

              {featuredBook.excerpt && (
                <div className="mt-4 p-3 rounded bg-[#1C1008]/80 border-l-2 border-[#C59B27] text-xs sm:text-sm font-serif text-[#EBE0CD] italic">
                  {featuredBook.excerpt}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  id="featured-book-detail-btn"
                  onClick={() => onSelectBook(featuredBook)}
                  className="px-5 py-2.5 rounded-md font-serif text-sm font-semibold bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1A0E06] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Bookmark className="w-4 h-4 text-[#1A0E06]" />
                  <span>Tam Künyeyi İncele</span>
                </button>

                <button
                  onClick={() => onGoToMap(featuredBook.shelfCode)}
                  className="px-4 py-2.5 rounded-md font-serif text-xs sm:text-sm text-[#F3E5AB] bg-[#2E1B11] hover:bg-[#3D261A] border border-[#C59B27]/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
                  <span>Rafını Haritada Gör ({featuredBook.shelfCode})</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Thematic Collection Hubs (Instant routing to filtered catalog) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[#C59B27]/30">
          <div>
            <span className="text-xs font-serif text-[#C59B27] tracking-widest uppercase block mb-1">
              Özel Koleksiyon Bölümleri
            </span>
            <h2
              className="text-2xl sm:text-3xl font-serif font-bold text-[#FFF7E8]"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              Tematik Salonlar
            </h2>
          </div>
          <button
            onClick={() => onGoToCatalog()}
            className="text-xs sm:text-sm font-serif text-[#E5BC44] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Tüm Rafları Gör ({totalBooksCount}+ Cilt)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {thematicHubs.map((hub) => (
            <div
              key={hub.title}
              onClick={() => onGoToCatalog(hub.category)}
              className="group p-4 rounded-lg border border-[#C59B27]/30 bg-[#25160E] hover:bg-[#321E14] hover:border-[#C59B27] transition-all duration-200 cursor-pointer flex flex-col justify-between text-left shadow-md hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-[#1A0E08] border border-[#C59B27]/40 text-[#E5BC44]">
                    {hub.shelfTag}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C59B27] group-hover:translate-x-1 transition-transform" />
                </div>
                <h3
                  className="text-lg font-serif font-bold text-[#FFF7E8] group-hover:text-[#E5BC44] transition-colors"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {hub.title}
                </h3>
                <p className="mt-1 text-xs font-serif text-[#D2C2A8] leading-relaxed">
                  {hub.description}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-[#C59B27]/20 flex items-center justify-between text-[11px] font-serif text-[#C59B27]">
                <span>{hub.category}</span>
                <span className="font-semibold group-hover:text-white transition-colors">
                  Rafları Aç →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
