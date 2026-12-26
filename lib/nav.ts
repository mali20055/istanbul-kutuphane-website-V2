// Navigasyon öğeleri (PRODUCT.md §4).
import { BookOpen, Feather, Home, Landmark, Map } from 'lucide-react';

export const NAV = [
  { href: '/', label: 'Ana sayfa', icon: Home },
  { href: '/katalog', label: 'Envanter', icon: BookOpen },
  { href: '/katip', label: 'Kâtip', icon: Feather },
  { href: '/mekan', label: 'Kütüphane', icon: Map },
  { href: '/tarih', label: 'Tarih', icon: Landmark },
] as const;

export function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/katalog') return pathname.startsWith('/katalog') || pathname.startsWith('/kitap/') || pathname.startsWith('/sahaf');
  if (href === '/tarih' && pathname === '/gez') return true;
  if (href === '/mekan') return pathname.startsWith('/mekan') || pathname.startsWith('/panel/sayim') || pathname.startsWith('/panel/isbn');
  return pathname.startsWith(href);
}

export function pageTitle(pathname: string): string {
  if (pathname === '/') return 'İstanbul Kitaplığı';
  if (pathname.startsWith('/katalog')) return 'Envanter';
  if (pathname.startsWith('/panel/duzenle')) return 'Kitabı düzenle';
  if (pathname.startsWith('/kitap/')) return 'Kitap';
  if (pathname.startsWith('/panel/ekle')) return 'Kitap ekle';
  if (pathname.startsWith('/katip')) return 'Kütüphane Kâtibi';
  if (pathname.startsWith('/mekan')) return 'Kütüphane';
  if (pathname.startsWith('/panel/sayim/fotograf/demo')) return 'Sayım denemesi';
  if (pathname.startsWith('/panel/sayim/fotograf')) return 'Fotoğrafla sayım';
  if (pathname.startsWith('/panel/sayim/bekleyenler')) return 'Eşleşme bekleyenler';
  if (pathname.startsWith('/panel/sayim/etiketler')) return 'Raf etiketleri';
  if (pathname.startsWith('/panel/sayim') || pathname.startsWith('/panel/isbn')) return 'ISBN ve raf girişi';
  if (pathname.startsWith('/panel/aranan')) return 'Aranan kitaplar';
  if (pathname.startsWith('/panel/veri')) return 'Veri bakımı';
  if (pathname.startsWith('/panel/plan/demo')) return 'Rafa yerleştirme';
  if (pathname.startsWith('/panel/plan')) return 'Kütüphane planı';
  if (pathname.startsWith('/panel')) return 'Yönetim paneli';
  if (pathname.startsWith('/ayarlar')) return 'Ayarlar';
  if (pathname === '/gez') return 'Serbest gezinme';
  if (pathname.startsWith('/tarih')) return 'Şehrin Hikâyesi';
  if (pathname.startsWith('/sahaf')) return 'Sahaf modu';
  if (pathname.startsWith('/istatistik')) return 'İstatistik';
  return 'İstanbul Kitaplığı';
}

/** Arama kutusuna odaklanma isteği (kısayol, üst çubuk). */
export const FOCUS_SEARCH_EVENT = 'kitaplik:arama-odak';
