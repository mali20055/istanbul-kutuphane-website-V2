'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { SAMPLE_BOOKS } from '@/lib/data';
import { Book, Category, ActivePage } from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { HomePageView } from '@/components/HomePageView';
import { CatalogPageView } from '@/components/CatalogPageView';
import { BookDetailPageView } from '@/components/BookDetailPageView';
import { FloorPlanPageView } from '@/components/FloorPlanPageView';
import { AiSearchPageView } from '@/components/AiSearchPageView';
import { MosaicBackground } from '@/components/ByzantineDecor';
import { PageTransition } from '@/components/PageTransition';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedShelfForMap, setSelectedShelfForMap] = useState<string | undefined>(undefined);

  // Search & Filter state for catalog
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [sortBy, setSortBy] = useState<'default' | 'title-asc' | 'year-desc' | 'year-asc'>('default');

  // Featured book for home page
  const featuredBook = useMemo(() => {
    return SAMPLE_BOOKS[0]; // Byzantion'dan Konstantinopolis'e
  }, []);

  // Filter and sort catalog books
  const filteredBooks = useMemo(() => {
    return SAMPLE_BOOKS.filter((book) => {
      // Category filter
      if (
        selectedCategories.length > 0 &&
        !book.categories.some((cat) => selectedCategories.includes(cat))
      ) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = book.title.toLowerCase().includes(query);
        const matchesAuthor = book.author.toLowerCase().includes(query);
        const matchesPublisher = book.publisher.toLowerCase().includes(query);
        const matchesSubtitle = book.subtitle ? book.subtitle.toLowerCase().includes(query) : false;
        const matchesShelf = book.shelfLocation.toLowerCase().includes(query);
        const matchesCategory = book.categories.some((c) => c.toLowerCase().includes(query));

        if (
          !matchesTitle &&
          !matchesAuthor &&
          !matchesPublisher &&
          !matchesSubtitle &&
          !matchesShelf &&
          !matchesCategory
        ) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title, 'tr');
      }
      if (sortBy === 'year-desc') {
        return b.publishYear - a.publishYear;
      }
      if (sortBy === 'year-asc') {
        return a.publishYear - b.publishYear;
      }
      return 0;
    });
  }, [searchQuery, selectedCategories, sortBy]);

  // Navigate to page handler (scrolls to top smoothly)
  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open book in dedicated full detail page
  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    setActivePage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open catalog with pre-selected category
  const handleGoToCatalogWithCategory = (category?: Category) => {
    if (category) {
      setSelectedCategories([category]);
      setSearchQuery('');
    }
    setActivePage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open floor plan with shelf highlighted
  const handleGoToFloorPlanWithShelf = (shelfCode?: string) => {
    if (shelfCode) {
      setSelectedShelfForMap(shelfCode);
    }
    setActivePage('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Category toggle in catalog
  const handleToggleCategory = (category: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSortBy('default');
  };

  // Previous & next books on detail page
  const currentBookIndex = useMemo(() => {
    if (!selectedBook) return -1;
    return filteredBooks.findIndex((b) => b.id === selectedBook.id);
  }, [selectedBook, filteredBooks]);

  const handlePrevBook = () => {
    if (currentBookIndex > 0) {
      setSelectedBook(filteredBooks[currentBookIndex - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextBook = () => {
    if (currentBookIndex >= 0 && currentBookIndex < filteredBooks.length - 1) {
      setSelectedBook(filteredBooks[currentBookIndex + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Find similar books for detail page
  const similarBooks = useMemo(() => {
    if (!selectedBook) return [];
    return SAMPLE_BOOKS.filter(
      (b) =>
        b.id !== selectedBook.id &&
        (b.categories.some((c) => selectedBook.categories.includes(c)) ||
          b.shelfCode.slice(0, 5) === selectedBook.shelfCode.slice(0, 5))
    );
  }, [selectedBook]);

  return (
    <div className="relative min-h-screen bg-[#180F0A] text-[#EFE3CF] overflow-x-hidden selection:bg-[#C59B27]/30 selection:text-[#FFF7DE]">
      {/* Background wood grain / mosaic ambient effect */}
      <MosaicBackground />

      {/* Persistent Multi-Page Navigation Header */}
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        selectedBookTitle={selectedBook?.title}
        hasSelectedBook={!!selectedBook}
      />

      {/* Main Page Content with Manuscript Page-Turn / Parchment Opening Transition */}
      <main className="relative z-10 pb-24 md:pb-16 overflow-hidden">
        <PageTransition
          pageKey={activePage === 'detail' && selectedBook ? `detail-${selectedBook.id}` : activePage}
        >
          {/* Page 1: Dedicated Entrance & Visitor Guide */}
          {activePage === 'home' && (
            <HomePageView
              onGoToCatalog={handleGoToCatalogWithCategory}
              onGoToMap={handleGoToFloorPlanWithShelf}
              onGoToAiSearch={() => handleNavigate('ai-search')}
              onSelectBook={handleSelectBook}
              featuredBook={featuredBook}
              totalBooksCount={2200}
            />
          )}

          {/* Page 2: Dedicated Digital Shelves / Catalog Search */}
          {activePage === 'catalog' && (
            <CatalogPageView
              books={filteredBooks}
              allBooksCount={SAMPLE_BOOKS.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategories={selectedCategories}
              onToggleCategory={handleToggleCategory}
              onClearAllFilters={handleClearAllFilters}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onSelectBook={handleSelectBook}
            />
          )}

          {/* Page 3: Dedicated Full Page Book View */}
          {activePage === 'detail' && selectedBook && (
            <BookDetailPageView
              book={selectedBook}
              onBackToCatalog={() => handleNavigate('catalog')}
              onGoToFloorPlan={handleGoToFloorPlanWithShelf}
              onSelectBook={handleSelectBook}
              onPrevBook={handlePrevBook}
              onNextBook={handleNextBook}
              hasPrev={currentBookIndex > 0}
              hasNext={currentBookIndex >= 0 && currentBookIndex < filteredBooks.length - 1}
              similarBooks={similarBooks}
            />
          )}

          {/* Page 4: Dedicated AI Research Desk (Kütüphane Kâtibi) */}
          {activePage === 'ai-search' && (
            <AiSearchPageView
              onSelectBook={handleSelectBook}
              onGoToFloorPlan={handleGoToFloorPlanWithShelf}
            />
          )}

          {/* Page 5: Dedicated Floor Plan & Physical Shelf Guide */}
          {activePage === 'map' && (
            <FloorPlanPageView
              onGoToCatalogWithFilter={(cat, query) => {
                if (cat) setSelectedCategories([cat]);
                if (query) setSearchQuery(query);
                handleNavigate('catalog');
              }}
              onSelectBook={handleSelectBook}
              initialShelfCode={selectedShelfForMap}
            />
          )}
        </PageTransition>
      </main>
    </div>
  );
}
