'use client';
// Mobil üst çubuk (DESIGN.md §8.11): 52px, sayfa başlığı + arama + ayarlar. Güvenli alan payı.
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, LayoutDashboard, Search, Settings } from 'lucide-react';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { pageTitle } from '@/lib/nav';
import { Semse } from '@/components/ornament/Semse';
import { openSearch } from './shortcuts';

export function MobileHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const owner = useIsOwner();
  const deep = pathname.startsWith('/kitap/') || pathname.startsWith('/ayarlar') || pathname.startsWith('/panel/') || pathname.startsWith('/sahaf');
  const isHome = pathname === '/';
  return (
    <header data-chrome="mhead" className="safe-top sticky top-0 z-40 border-b border-line bg-raised lg:hidden">
      <div className="flex h-13 items-center gap-1 px-1.5">
        {deep ? (
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? router.back() : router.push('/katalog'))}
            aria-label="Geri"
            className="grid h-11 w-11 place-items-center rounded-m text-ink-2 active:bg-card"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
        ) : (
          <span className="grid h-11 w-11 place-items-center text-gold">
            <Semse className="h-6 w-6" />
          </span>
        )}
        <p aria-hidden className={`min-w-0 flex-1 truncate ${isHome ? 'font-display text-[21px] font-bold' : 'font-serif text-lg font-semibold'}`}>
          {pageTitle(pathname)}
        </p>
        {!pathname.startsWith('/katalog') ? (
          <button type="button" onClick={() => openSearch(true)} aria-label="Ara" className="grid h-11 w-11 place-items-center rounded-m text-ink-2 active:bg-card">
            <Search className="h-5.5 w-5.5" aria-hidden />
          </button>
        ) : null}
        {owner && !pathname.startsWith('/panel') ? (
          <Link href="/panel" aria-label="Yönetim paneli" className="grid h-11 w-11 place-items-center rounded-m text-ink-2 active:bg-card">
            <LayoutDashboard className="h-5.5 w-5.5" aria-hidden />
          </Link>
        ) : null}
        <Link href="/ayarlar" aria-label="Ayarlar" className="grid h-11 w-11 place-items-center rounded-m text-ink-2 active:bg-card">
          <Settings className="h-5.5 w-5.5" aria-hidden />
        </Link>
      </div>
    </header>
  );
}
