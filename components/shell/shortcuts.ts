'use client';
import { FOCUS_SEARCH_EVENT } from '@/lib/nav';
import { openFinder } from '@/components/search/Finder';

/** Katalogdaysa oradaki arama kutusuna odaklanır; başka her yerde "Bul" penceresini açar. */
export function openSearch(force = false) {
  if (!force && window.location.pathname.startsWith('/katalog')) {
    window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT));
    return;
  }
  openFinder();
}
