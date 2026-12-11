'use client';
import { FOCUS_SEARCH_EVENT } from '@/lib/nav';

/** Kataloğa gidip arama kutusuna odaklanır (sayfadaysa sadece odak). */
export function openSearch() {
  if (window.location.pathname.startsWith('/katalog')) {
    window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT));
    return;
  }
  window.dispatchEvent(new CustomEvent('kitaplik:navigate', { detail: '/katalog?ara=1' }));
}
