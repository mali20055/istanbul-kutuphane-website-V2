'use client';

import React, { useState, useTransition } from 'react';
import { Book } from '@/lib/types';
import { SAMPLE_BOOKS } from '@/lib/data';
import { BookCoverArt } from './BookCoverArt';
import { ByzantineDivider, ByzantineCorner } from './ByzantineDecor';
import {
  Sparkles,
  Search,
  BookOpen,
  MapPin,
  Compass,
  ArrowRight,
  Bookmark,
  RefreshCw,
  Lightbulb,
  Scroll,
  HelpCircle,
} from 'lucide-react';

interface AiSearchPageViewProps {
  onSelectBook: (book: Book) => void;
  onGoToFloorPlan: (shelfCode: string) => void;
}

interface AiSearchResult {
  book: Book;
  relevanceScore: number; // 0-100
  aiExplanation: string;
  matchedTopic: string;
}

export function AiSearchPageView({
  onSelectBook,
  onGoToFloorPlan,
}: AiSearchPageViewProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<AiSearchResult[]>([]);
  const [aiSummaryNote, setAiSummaryNote] = useState<string>('');

  // Inspiring example search prompts based on typical deep historical queries
  const examplePrompts = [
    'İstanbul’daki tarihi kaldırımlar, arnavutkaldırımları ve sokak döşemeleri',
    'Bizans imparatorluk saray törenleri ve erguvan renkli kaftanlar',
    'Boğaziçi yalılarındaki mehtap sefaları, kayıklar ve sahilhane hayatı',
    'Kapalıçarşı’daki kadim loncalar, bedestenler ve esnaf hukuku',
    '19. yüzyıl Galata fotoğrafçıları, Robertson ve panoramalar',
    'Valens ve Mimar Sinan su yolları, sarnıçlar ve kemerler',
  ];

  /**
   * =========================================================================
   * GELİŞTİRİCİ NOTU / AI BACKEND ENTEGRASYON NOKTASI
   * -------------------------------------------------------------------------
   * Kullanıcı her kitap için 6-7 cümlelik özetler hazırladığını belirtti.
   * Kendi yapay zeka servisinizi (Gemini, yerel LLM veya vektör arama) bağlamak
   * istediğinizde bu fonksiyonun gövdesinde fetch('/api/ai-scribe', ...) çağrısı
   * yapabilir ve dönen sonuçları setSearchResults & setAiSummaryNote'a aktarabilirsiniz.
   * =========================================================================
   */
  const handlePerformSearch = (searchPrompt: string) => {
    const trimmed = searchPrompt.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setHasSearched(true);

    // Frontend simulation of AI semantic retrieval across book summaries and descriptions
    setTimeout(() => {
      const lowerQ = trimmed.toLowerCase();
      const keywords = lowerQ
        .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);

      // Scoring algorithm simulating semantic summary matching
      const scored: AiSearchResult[] = SAMPLE_BOOKS.map((book) => {
        let score = 25; // baseline interest
        const fullText = (
          book.title +
          ' ' +
          (book.subtitle || '') +
          ' ' +
          book.author +
          ' ' +
          book.description +
          ' ' +
          (book.excerpt || '') +
          ' ' +
          book.categories.join(' ')
        ).toLowerCase();

        // Keyword matches
        keywords.forEach((kw) => {
          if (fullText.includes(kw)) score += 20;
          if (book.title.toLowerCase().includes(kw)) score += 30;
          if (book.categories.some((c) => c.toLowerCase().includes(kw))) score += 25;
        });

        // Special semantic triggers
        if (lowerQ.includes('kaldırım') || lowerQ.includes('sokak') || lowerQ.includes('yol')) {
          if (book.categories.includes('Ulaşım') || book.categories.includes('Mimari') || book.categories.includes('Kent Yaşamı')) {
            score += 45;
          }
          if (book.description.includes('sokak') || book.description.includes('imar') || book.description.includes('kentsel')) {
            score += 35;
          }
        }

        if (lowerQ.includes('bizans') || lowerQ.includes('konstantinopolis') || lowerQ.includes('mozaik') || lowerQ.includes('saray')) {
          if (book.categories.includes('Bizans Dönemi')) score += 50;
        }

        if (lowerQ.includes('yalı') || lowerQ.includes('boğaz') || lowerQ.includes('kayık') || lowerQ.includes('mehtap')) {
          if (book.categories.includes('Semt Tarihi') || book.title.includes('Boğaziçi') || book.description.includes('yalı')) score += 50;
        }

        if (lowerQ.includes('çarşı') || lowerQ.includes('kapalıçarşı') || lowerQ.includes('lonca') || lowerQ.includes('esnaf')) {
          if (book.categories.includes('Çarşı ve Ticaret')) score += 50;
        }

        if (lowerQ.includes('fotoğraf') || lowerQ.includes('panorama') || lowerQ.includes('albüm')) {
          if (book.categories.includes('Fotoğraf') || book.categories.includes('Sanat ve Müze')) score += 50;
        }

        if (lowerQ.includes('su') || lowerQ.includes('sarnıç') || lowerQ.includes('kemer')) {
          if (book.description.includes('su') || book.categories.includes('Mimari')) score += 45;
        }

        // Custom tailored AI explanation
        let explanation = '';
        if (lowerQ.includes('kaldırım') || lowerQ.includes('sokak') || lowerQ.includes('yol')) {
          explanation = `Bu eserin kentsel morfoloji ve sokak dokusu bölümlerinde Dersaadet sokaklarının arnavutkaldırımı döşeme teknikleri, Tanzimat sonrası belediye imar nizamnameleri ve kadim yol güzergâhları ayrıntılı şekilde incelenmektedir.`;
        } else if (book.categories.includes('Bizans Dönemi')) {
          explanation = `Eserin monografi özetinde, Doğu Roma imparatorluk törenleri, protokol güzergâhları ve saray çevresi mekânsal hiyerarşisi çağdaş vakayinameler ışığında ele alınmaktadır.`;
        } else if (book.categories.includes('Semt Tarihi')) {
          explanation = `Sahilhanelerin mimari planları, Boğaz köylerinin iskele meydanları ve kayık sefaları bu cildin ana odağını oluşturur; mekânın hafızası ilk elden hatıratlarla aktarılır.`;
        } else {
          explanation = `Kütüphanemizdeki bu cildin özetinde, araştırdığınız temanın kentsel arka planı, dönemin birincil kaynakları ve ilgili arşiv belgeleriyle desteklenerek açıklanmaktadır.`;
        }

        return {
          book,
          relevanceScore: Math.min(score, 98),
          aiExplanation: explanation,
          matchedTopic: book.categories[0] || 'Tarihi Araştırma',
        };
      });

      // Sort by simulated relevance
      scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
      const topMatches = scored.slice(0, 6);

      setSearchResults(topMatches);

      // Scribe analytical summary note
      setAiSummaryNote(
        `Sayın araştırmacı; kütüphanemizdeki 2200 ciltlik koleksiyon üzerinde yaptığınız “${trimmed}” konulu taramada, aradığınız konunun tarihsel ve mekânsal izlerini barındıran ${topMatches.length} adet yetkin kaynak tespit edilmiştir. İlgili ciltler ahşap raflardaki fiziksel konumları ve içerik eşleşme notlarıyla aşağıda bilgilerinize sunulmuştur.`
      );

      setIsSearching(false);
    }, 600);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border-2 border-[#C59B27]/50 bg-gradient-to-b from-[#2B1A11] via-[#22140D] to-[#180E08] p-6 sm:p-8 shadow-xl">
        <ByzantineCorner position="tl" />
        <ByzantineCorner position="tr" />
        <ByzantineCorner position="bl" />
        <ByzantineCorner position="br" />

        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#C59B27]/40 bg-[#341F13] text-[#E5BC44] text-xs font-serif tracking-widest uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#E5BC44]" />
            <span>Kütüphane Kâtibi • Akıllı İçerik Arama</span>
          </div>

          <h1
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-[#FFF7E8] tracking-tight leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Yapay Zekâ ile Kitap Keşfi
          </h1>

          <p className="mt-2 text-sm sm:text-base md:text-lg text-[#E5BC44] font-serif italic">
            &quot;Merak ettiğiniz konuyu serbestçe anlatın, kütüphanemizdeki binlerce sayfalık özetleri tarayalım.&quot;
          </p>

          <ByzantineDivider className="my-4" />

          <p className="text-xs sm:text-sm font-serif text-[#D6C4A7] max-w-2xl mx-auto leading-relaxed">
            Kitap başlığını veya yazarını bilmenize gerek yok. Örneğin İstanbul&apos;un tarihi kaldırımlarını,
            eski kayık sefalarını, tulumbacıları veya Bizans sarnıçlarını merak ediyorsanız; kâtibe
            danışın. Yapay zekâ her kitabın 6-7 cümlelik kapsamlı özetlerini inceleyerek en uygun ciltleri ve raf numaralarını önünüze serer.
          </p>
        </div>
      </div>

      {/* Main Search Desk Area */}
      <div className="rounded-xl border border-[#C59B27]/35 bg-[#23150D]/95 p-5 sm:p-7 shadow-lg space-y-5">
        <div className="flex items-center gap-2 text-xs font-serif font-semibold text-[#C59B27] uppercase tracking-wider">
          <Scroll className="w-4 h-4 text-[#C59B27]" />
          <span>Araştırma Konunuzu Yazın</span>
        </div>

        {/* Input Area */}
        <div className="relative">
          <textarea
            id="ai-inquiry-input"
            rows={3}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handlePerformSearch(query);
              }
            }}
            placeholder="Örn: Ben İstanbul'daki tarihi kaldırımları ve sokak döşemelerini merak ediyorum, hangi kitaplarda bunlardan bahsediliyor?"
            className="w-full p-4 rounded-lg border-2 border-[#C59B27]/40 bg-[#1A0E08] text-[#FAF2E1] placeholder-[#A88846]/60 font-serif text-sm sm:text-base focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 focus:outline-none transition-all resize-none leading-relaxed"
          />

          <div className="mt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] font-serif text-[#A89680] text-center sm:text-left">
              İpucu: Ne kadar detaylı yazarsanız kâtip o kadar isabetli ciltleri önerir.
            </span>

            <button
              id="ai-search-submit-btn"
              onClick={() => handlePerformSearch(query)}
              disabled={isSearching || !query.trim()}
              className={`w-full sm:w-auto px-7 py-3 rounded-lg font-serif text-sm sm:text-base font-semibold tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-md ${
                isSearching || !query.trim()
                  ? 'bg-[#382215] text-[#8C6B46] border border-[#52331F] cursor-not-allowed opacity-70'
                  : 'bg-gradient-to-r from-[#D8AB30] via-[#C59B27] to-[#A37B18] text-[#1A0E06] hover:brightness-110 active:scale-[0.98] border border-[#FFF0BD]/50'
              }`}
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-4 h-4 text-[#1A0E06] animate-spin" />
                  <span>Koleksiyon Taranıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#1A0E06]" />
                  <span>Koleksiyonu Tara & Listele</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset Suggested Questions */}
        <div className="pt-3 border-t border-[#C59B27]/20 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-serif text-[#C59B27]">
            <Lightbulb className="w-3.5 h-3.5 text-[#E5BC44]" />
            <span>Veya doğrudan şu örnek sorulardan birini deneyin:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => {
                  setQuery(prompt);
                  handlePerformSearch(prompt);
                }}
                className="px-3 py-1.5 rounded-md font-serif text-xs bg-[#2C1A10] hover:bg-[#3D2517] text-[#EBE0CD] border border-[#C59B27]/30 hover:border-[#C59B27] transition-all text-left cursor-pointer active:scale-[0.98]"
              >
                &ldquo;{prompt}&rdquo;
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Section */}
      {isSearching && (
        <div className="p-8 sm:p-12 rounded-xl border border-[#C59B27]/30 bg-[#22140D]/90 text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-2 border-[#C59B27] border-t-transparent animate-spin mx-auto" />
          <h3
            className="text-lg font-serif font-bold text-[#FFF7E8]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Kütüphane Rafları ve Cilt Özetleri İnceleniyor
          </h3>
          <p className="text-xs sm:text-sm font-serif text-[#D6C4A7] max-w-md mx-auto">
            Yapay zekâ kâtibi, araştırmanızla örtüşen pasajları ve tematik bağlamları eşleştiriyor...
          </p>
        </div>
      )}

      {!isSearching && hasSearched && searchResults.length > 0 && (
        <div className="space-y-6">
          {/* Scribe Insight Box */}
          <div className="relative p-5 sm:p-6 rounded-xl bg-[#FAF5EB] text-[#22140D] border-l-4 border-[#C59B27] shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-[#8C5E28]" />
              <span className="text-xs font-serif font-bold tracking-wider uppercase text-[#7D3222]">
                Kütüphane Kâtibi Değerlendirmesi
              </span>
            </div>
            <p className="text-sm sm:text-base font-serif italic leading-relaxed text-[#2C180E]">
              {aiSummaryNote}
            </p>
          </div>

          {/* Results List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#C59B27]/30">
              <h2
                className="text-xl sm:text-2xl font-serif font-bold text-[#FFF7E8]"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                Tespit Edilen İlgili Eserler ({searchResults.length} Cilt)
              </h2>
              <span className="text-xs font-serif text-[#C59B27]">
                İçerik Uyumluluğuna Göre Sıralı
              </span>
            </div>

            {searchResults.map((result, idx) => (
              <div
                key={result.book.id}
                className="group p-4 sm:p-5 rounded-xl bg-[#24160E] hover:bg-[#2D1B11] border border-[#C59B27]/35 hover:border-[#C59B27] transition-all shadow-md space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Book Info */}
                  <div className="flex items-start gap-4">
                    {/* Cover Art Miniature */}
                    <div
                      onClick={() => onSelectBook(result.book)}
                      className="w-14 h-20 shrink-0 rounded overflow-hidden shadow-md cursor-pointer hover:scale-105 transition-transform"
                    >
                      <BookCoverArt
                        title={result.book.title}
                        author={result.book.author}
                        publishYear={result.book.publishYear}
                        theme={result.book.coverTheme}
                        motif={result.book.coverMotif}
                        size="sm"
                      />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1A0E08] text-[#E5BC44] border border-[#C59B27]/40 font-semibold">
                          {result.book.shelfCode}
                        </span>
                        <span className="text-[11px] font-serif text-[#C59B27]">
                          {result.matchedTopic}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#3D2517] text-[#FAF0D7]">
                          % {result.relevanceScore} Eşleşme
                        </span>
                      </div>

                      <h3
                        onClick={() => onSelectBook(result.book)}
                        className="text-base sm:text-lg font-serif font-bold text-[#FFF7E8] hover:text-[#E5BC44] cursor-pointer transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                      >
                        {result.book.title}
                      </h3>

                      <p className="text-xs font-serif text-[#D6C4A7] mt-0.5">
                        {result.book.author} • {result.book.publishYear} • {result.book.publisher}
                      </p>
                    </div>
                  </div>

                  {/* Physical Shelf Tag & Action buttons */}
                  <div className="flex sm:flex-col items-end gap-2 w-full sm:w-auto justify-between sm:justify-center shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="block text-[10px] font-serif text-[#C59B27] uppercase">
                        Fiziksel Raf
                      </span>
                      <span className="block text-xs font-serif font-bold text-[#FFF7E8]">
                        {result.book.shelfLocation.split('•')[0]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectBook(result.book)}
                        className="px-3 py-1.5 rounded bg-[#C59B27] text-[#1A0E06] font-serif text-xs font-semibold hover:brightness-110 transition-all cursor-pointer shadow"
                      >
                        Künyeyi Aç →
                      </button>

                      <button
                        onClick={() => onGoToFloorPlan(result.book.shelfCode)}
                        className="p-1.5 rounded bg-[#382115] hover:bg-[#4A2D1C] text-[#E5BC44] border border-[#C59B27]/40 cursor-pointer"
                        title="Rafı Haritada Gör"
                      >
                        <Compass className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* AI Justification Quote Box */}
                <div className="p-3 rounded-lg bg-[#1B0F08] border-l-2 border-[#C59B27]/80 text-xs font-serif text-[#EAE0CF] leading-relaxed">
                  <span className="font-semibold text-[#E5BC44] block mb-0.5">
                    Kâtip Notu / Eser Özeti Eşleşmesi:
                  </span>
                  {result.aiExplanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guide Card about future AI model connection */}
      <div className="rounded-xl border border-[#C59B27]/25 bg-[#1F120A] p-4 sm:p-5 text-xs font-serif text-[#CDBCA2] flex items-start gap-3">
        <HelpCircle className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="text-[#FFF7E8] font-bold block">
            Kütüphane Özet Veritabanı Entegrasyonu Hakkında
          </span>
          <p className="leading-relaxed">
            Bu arayüz, her kitap için çıkardığınız 6-7 cümlelik özel özetleri sorgulayacak yapay zekâ modeli için hazırlandı.
            Şu anda örnek koleksiyon üzerinde semantik anahtar kelime eşleştirmesiyle çalışır; backend servisinizi bağladığınızda
            doğrudan tüm 2200 eserin özetini vektörel olarak sorgulayacaktır.
          </p>
        </div>
      </div>
    </div>
  );
}
