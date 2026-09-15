'use client';

import React, { useState } from 'react';
import { SAMPLE_BOOKS } from '@/lib/data';
import { Book, Category } from '@/lib/types';
import {
  Compass,
  MapPin,
  BookOpen,
  ArrowRight,
  Building,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';

interface FloorPlanPageViewProps {
  onGoToCatalogWithFilter: (category?: Category, searchQuery?: string) => void;
  onSelectBook: (book: Book) => void;
  initialShelfCode?: string;
}

interface SalonZone {
  id: string;
  name: string;
  codePrefix: string;
  wing: string;
  categories: Category[];
  shelfCodes: string[];
  description: string;
  readingTable: string;
}

export function FloorPlanPageView({
  onGoToCatalogWithFilter,
  onSelectBook,
  initialShelfCode,
}: FloorPlanPageViewProps) {
  const [selectedSalonId, setSelectedSalonId] = useState<string>(() => {
    if (initialShelfCode) {
      if (initialShelfCode.startsWith('Raf A')) return 'salon-a';
      if (initialShelfCode.startsWith('Raf B') && !initialShelfCode.includes('U')) return 'salon-b';
      if (initialShelfCode.startsWith('Raf C')) return 'salon-c';
      if (initialShelfCode.startsWith('Raf D') || initialShelfCode.startsWith('Raf G') || initialShelfCode.startsWith('Raf H'))
        return 'salon-d';
      if (initialShelfCode.startsWith('Raf U') || initialShelfCode === 'Raf B-08') return 'salon-u';
      if (initialShelfCode.startsWith('Raf F') || initialShelfCode.startsWith('Raf S')) return 'salon-special';
    }
    return 'salon-a';
  });

  const salons: SalonZone[] = [
    {
      id: 'salon-a',
      name: 'Ana Salon: Bizans & Konstantinopolis Koleksiyonu',
      codePrefix: 'A',
      wing: 'Zemin Kat • Merkez Kubbe Altı',
      categories: ['Bizans Dönemi', 'Mimari', 'Akademik Yayın'],
      shelfCodes: ['Raf A-01', 'Raf A-03', 'Raf A-05', 'Raf A-07', 'Raf A-10'],
      description:
        'Byzantion’dan 1453’e Doğu Roma kentsel dokusu, Ayasofya ve Kariye mozaikleri, sarnıçlar ve imparatorluk törenleri monografileri.',
      readingTable: 'Büyük Mermer Okuma Masası 1 & 2',
    },
    {
      id: 'salon-b',
      name: 'Doğu Kanadı: Boğaziçi, Yalılar ve Edebiyat',
      codePrefix: 'B & R',
      wing: 'Doğu Kanadı • Boğaz Cephesi',
      categories: ['Semt Tarihi', 'Roman', 'Genel'],
      shelfCodes: ['Raf B-01', 'Raf B-06', 'Raf B-12', 'Raf R-02', 'Raf R-05'],
      description:
        'Ahşap sahilhaneler, Boğaz köyleri, Tanpınar’ın İstanbul güzergâhları ve şiirsel semt monografileri.',
      readingTable: 'Ceviz Okuma Masası 3',
    },
    {
      id: 'salon-c',
      name: 'Batı Kanadı: Galata, Levantenler ve Haliç',
      codePrefix: 'C',
      wing: 'Batı Kanadı • Galata Cephesi',
      categories: ['Semt Tarihi', 'Azınlıklar', 'Kent Yaşamı', 'Din ve Tasavvuf'],
      shelfCodes: ['Raf C-01', 'Raf C-04', 'Raf C-09', 'Raf C-12'],
      description:
        'Ceneviz surları, Pera elçilikleri, Balat ve Fener’in çok sesli mahalleleri, sinagoglar, kiliseler ve pasajlar.',
      readingTable: 'Sedir Köşesi ve Harita İnceleme Masası',
    },
    {
      id: 'salon-d',
      name: 'Güney Kanadı: Çarşılar, Loncalar ve Mutfak',
      codePrefix: 'D, G & H',
      wing: 'Güney Kanadı • Avlu Tarafı',
      categories: ['Çarşı ve Ticaret', 'Gastronomi', 'Anı-Hatırat', 'Siyasi Tarih'],
      shelfCodes: ['Raf D-02', 'Raf G-01', 'Raf H-05'],
      description:
        'Kapalıçarşı esnaf nizamnameleri, bedestenler, saray matbahı defterleri ve Cağaloğlu Babıâli hatıratları.',
      readingTable: 'Uzun Ahşap Masa 4',
    },
    {
      id: 'salon-u',
      name: 'Kuzey Galerisi: Altyapı, Su Yolları ve Ulaşım',
      codePrefix: 'U & B-08',
      wing: 'Üst Asma Kat • Kuzey Koridoru',
      categories: ['Ulaşım', 'Mimari'],
      shelfCodes: ['Raf B-08', 'Raf U-03', 'Raf U-07'],
      description:
        'Valens ve Mimar Sinan su kemerleri, atlı ve elektrikli tramvaylar, Şirket-i Hayriye vapurları ve Tünel mühendisliği.',
      readingTable: 'Asma Kat Çizim ve Harita Masası',
    },
    {
      id: 'salon-special',
      name: 'Özel Salon: Nadir Seyahatnameler ve Albümler',
      codePrefix: 'S & F',
      wing: 'Özel Araştırma Odası (Sessiz Çalışma)',
      categories: ['Seyahatname', 'Fotoğraf', 'Sanat ve Müze'],
      shelfCodes: ['Raf S-01', 'Raf F-01', 'Raf F-03'],
      description:
        'Clavijo ve Evliya Çelebi seyahatnameleri, Abdullah Biraderler ve Robertson’ın devasa cam negatif albümleri.',
      readingTable: 'Nadir Eser Eldivenli İnceleme Masası',
    },
  ];

  const activeSalon = salons.find((s) => s.id === selectedSalonId) || salons[0];

  // Books present in active salon
  const salonBooks = SAMPLE_BOOKS.filter((b) => {
    return (
      activeSalon.shelfCodes.includes(b.shelfCode) ||
      b.categories.some((c) => activeSalon.categories.includes(c))
    );
  });

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#C59B27]/30">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-[#C59B27]/40 bg-[#28180F] text-[#E5BC44] text-xs font-serif tracking-wider uppercase mb-1.5">
            <Compass className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>Fiziksel Kütüphane Rehberi</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-[#FFF7E8]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Mekân & Raf Planı
          </h1>
          <p className="text-xs sm:text-sm font-serif text-[#D6C4A7] mt-1">
            Kütüphanede gezinirken elinizdeki cihazdan salonları, koridorları ve raf kodlarını
            kolayca takip edin.
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-[#27170E] border border-[#C59B27]/35 text-xs font-serif text-[#E5BC44] flex items-center gap-2">
          <Building className="w-4 h-4 text-[#C59B27]" />
          <span>Tarihi Kütüphane Binası (Sur İçi)</span>
        </div>
      </div>

      {/* Salon Selection Tabs / Floor Plan Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Salon List Buttons (5 cols) */}
        <div className="md:col-span-5 space-y-2.5">
          <span className="text-xs font-serif text-[#C59B27] uppercase tracking-widest block mb-1">
            Kütüphane Salonları
          </span>

          {salons.map((salon) => {
            const isSelected = salon.id === activeSalon.id;
            return (
              <button
                key={salon.id}
                onClick={() => setSelectedSalonId(salon.id)}
                className={`w-full p-3.5 rounded-lg border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#3A2215] border-[#E5BC44] shadow-md ring-1 ring-[#E5BC44]/40'
                    : 'bg-[#25170E] hover:bg-[#2F1D12] border-[#C59B27]/25 text-[#E0D2BC]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1B1008] border border-[#C59B27]/40 text-[#E5BC44] font-bold">
                      {salon.codePrefix} Rafları
                    </span>
                    <span className="text-[11px] font-serif text-[#C59B27]">
                      {salon.wing.split('•')[0]}
                    </span>
                  </div>
                  <h3 className="text-sm font-serif font-bold text-[#FFF7E8] leading-tight">
                    {salon.name.split(':')[0]}
                  </h3>
                  <p className="text-[11px] font-serif text-[#D6C4A7] line-clamp-1 mt-0.5">
                    {salon.name.split(':')[1]}
                  </p>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isSelected ? 'text-[#E5BC44] translate-x-1' : 'text-[#8C6239]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Selected Salon Detail & Shelf Inspector (7 cols) */}
        <div className="md:col-span-7 rounded-xl border-2 border-[#C59B27]/40 bg-[#25160E] p-5 sm:p-6 shadow-xl space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#1C1008] border border-[#C59B27]/40 text-[#E5BC44]">
                Konum: {activeSalon.wing}
              </span>
              <span className="text-xs font-serif text-[#C59B27]">
                {activeSalon.readingTable}
              </span>
            </div>

            <h2
              className="text-xl sm:text-2xl font-serif font-bold text-[#FFF7E8] mt-2"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {activeSalon.name}
            </h2>
            <p className="text-xs sm:text-sm font-serif text-[#D6C4A7] mt-1.5 leading-relaxed">
              {activeSalon.description}
            </p>
          </div>

          {/* Shelves in this salon */}
          <div className="p-3.5 rounded-lg bg-[#1D1009] border border-[#C59B27]/30 space-y-2">
            <span className="text-xs font-serif uppercase tracking-wider text-[#C59B27] block font-semibold">
              Bu Salonda Bulunan Ahşap Raflar
            </span>
            <div className="flex flex-wrap gap-2">
              {activeSalon.shelfCodes.map((code) => (
                <div
                  key={code}
                  className="px-3 py-1 rounded bg-[#2C1A10] border border-[#C59B27]/40 text-xs font-mono font-bold text-[#F3E5AB] flex items-center gap-1.5"
                >
                  <MapPin className="w-3 h-3 text-[#E5BC44]" />
                  <span>{code}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Categories in this salon */}
          <div>
            <span className="text-xs font-serif text-[#C59B27] block mb-1.5">
              Ana Konular:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeSalon.categories.map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-0.5 rounded text-xs font-serif bg-[#382115] text-[#F3E5AB] border border-[#C59B27]/30"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Sample Books in this salon */}
          <div className="pt-3 border-t border-[#C59B27]/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-[#FFF7E8]">
                Bu Salondan Örnek Ciltler ({salonBooks.length} Eser)
              </span>
              <button
                onClick={() => onGoToCatalogWithFilter(activeSalon.categories[0])}
                className="text-xs font-serif text-[#E5BC44] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Tümünü Dijital Rafta Gör</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {salonBooks.map((book) => (
                <div
                  key={book.id}
                  onClick={() => onSelectBook(book)}
                  className="p-2.5 rounded bg-[#1F110A] hover:bg-[#2C180E] border border-[#C59B27]/20 hover:border-[#C59B27] transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-[#E5BC44] block">
                      {book.shelfCode} • {book.callNumber}
                    </span>
                    <h4
                      className="text-xs sm:text-sm font-serif font-bold text-[#FFF7E8] group-hover:text-[#E5BC44] truncate"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {book.title}
                    </h4>
                    <p className="text-[11px] font-serif text-[#CDBCA2] truncate">
                      {book.author} ({book.publishYear})
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-serif text-[#C59B27] group-hover:text-white">
                    İncele →
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA to open catalog filtered by this salon */}
          <div className="pt-2">
            <button
              onClick={() => onGoToCatalogWithFilter(activeSalon.categories[0])}
              className="w-full py-2.5 rounded-lg font-serif text-sm font-semibold bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1A0E06] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
            >
              <BookOpen className="w-4 h-4 text-[#1A0E06]" />
              <span>{activeSalon.name.split(':')[0]} Eserlerini Raflarda Listele</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
