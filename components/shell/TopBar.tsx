'use client';
// Masaüstü üst çubuğu (DESIGN.md §8.11): 64px, logo, sekmeler, arama tetikleyici, ayarlar.
// Kitap Ekle ve Panel yalnız sahibe (K-26).
import Link from 'next/link';
import { LazyLink, isHeavyRoute } from '@/components/ui/LazyLink';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Plus, Search, Settings } from 'lucide-react';
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { NAV, isActive } from '@/lib/nav';
import { ButtonLink } from '@/components/ui/Button';
import { Semse } from '@/components/ornament/Semse';
import { VarakLine } from '@/components/ornament/VarakLine';
import { cn } from '@/lib/utils';
import { openSearch } from './shortcuts';

export function TopBar() {
  const pathname = usePathname();
  const owner = useIsOwner();
  return (
    <header data-chrome="top" className="sticky top-0 z-40 hidden bg-raised lg:block">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-8 px-6 xl:px-10">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <Semse className="h-7 w-7 text-gold" />
          <span className="font-display text-[22px] font-bold leading-none">İstanbul Kitaplığı</span>
        </Link>
        <nav aria-label="Ana gezinti" className="flex h-full items-stretch gap-1">
          {NAV.map((n) => {
            const active = isActive(pathname, n.href);
            const L = isHeavyRoute(n.href) ? LazyLink : Link;
            return (
              <L
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex items-center px-3 font-sans text-[15px] font-medium transition-colors',
                  active ? 'text-gold' : 'text-ink-2 hover:text-ink',
                )}
              >
                {n.label}
                {/* Altın çizgi: etkin sekmede dolu; üzerine gelince ortadan yanlara açılır */}
                <span
                  className={cn(
                    'absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold transition-transform duration-300 ease-[var(--ease-quill)] motion-reduce:transition-none',
                    active ? 'scale-x-100' : 'scale-x-0 opacity-50 group-hover:scale-x-100',
                  )}
                  aria-hidden
                />
              </L>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => openSearch(true)}
            className="flex h-11 w-[300px] items-center gap-2 rounded-m border border-input bg-card px-3 text-left text-muted transition-colors hover:border-gold/70 xl:w-[360px]"
          >
            <Search className="h-4.5 w-4.5" aria-hidden />
            <span className="flex-1 text-[15px]">Kitaplıkta ara</span>
            <kbd className="rounded-xs border border-line-strong px-1.5 font-sans text-xs text-ink-2">/</kbd>
          </button>
          {owner ? (
            <>
              <ButtonLink href="/panel/ekle" icon={<Plus className="h-4.5 w-4.5" aria-hidden />}>
                Kitap Ekle
              </ButtonLink>
              <Link
                href="/panel"
                aria-label="Yönetim paneli"
                title="Yönetim paneli"
                aria-current={pathname === '/panel' ? 'page' : undefined}
                className={cn('grid h-11 w-11 place-items-center rounded-m hover:bg-card', pathname.startsWith('/panel') ? 'text-gold' : 'text-ink-2')}
              >
                <LayoutDashboard className="h-5 w-5" aria-hidden />
              </Link>
            </>
          ) : null}
          <Link
            href="/ayarlar"
            aria-label="Ayarlar"
            title="Ayarlar"
            aria-current={pathname.startsWith('/ayarlar') ? 'page' : undefined}
            className={cn('grid h-11 w-11 place-items-center rounded-m hover:bg-card', pathname.startsWith('/ayarlar') ? 'text-gold' : 'text-ink-2')}
          >
            <Settings className="h-5 w-5" aria-hidden />
          </Link>
        </div>
      </div>
      <VarakLine />
    </header>
  );
}
