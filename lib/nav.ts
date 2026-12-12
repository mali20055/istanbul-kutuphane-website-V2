// Navigasyon öğeleri (PRODUCT.md §4).
import { BookOpen, Feather, Home, Map } from 'lucide-react';

export const NAV = [
  { href: '/', label: 'Giriş', icon: Home },
  { href: '/katalog', label: 'Raflar', icon: BookOpen },
  { href: '/katip', label: 'Kâtip', icon: Feather },
  { href: '/mekan', label: 'Plan', icon: Map },
] as const;

export function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/katalog') return pathname.startsWith('/katalog') || pathname.startsWith('/kitap/');
  if (href === '/mekan') return pathname.startsWith('/mekan') || pathname.startsWith('/sayim');
  return pathname.startsWith(href);
}

export function pageTitle(pathname: string): string {
  if (pathname === '/') return 'İstanbul Kitaplığı';
  if (pathname.startsWith('/katalog')) return 'Raflar';
  if (pathname.endsWith('/duzenle')) return 'Kitabı düzenle';
  if (pathname.startsWith('/kitap/')) return 'Kitap';
  if (pathname.startsWith('/ekle')) return 'Kitap ekle';
  if (pathname.startsWith('/katip')) return 'Kütüphane Kâtibi';
  if (pathname.startsWith('/mekan')) return 'Mekân & Raf';
  if (pathname.startsWith('/sayim')) return 'Raf sayımı';
  if (pathname.startsWith('/ayarlar')) return 'Ayarlar';
  return 'İstanbul Kitaplığı';
}

/** Arama kutusuna odaklanma isteği (kısayol, üst çubuk). */
export const FOCUS_SEARCH_EVENT = 'kitaplik:arama-odak';
