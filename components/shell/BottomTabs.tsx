'use client';
// Mobil alt sekme çubuğu (DESIGN.md §8.11): 64px + safe-area. Sahipte 5 öğe, ortada taşan 56px altın "+";
// ziyaretçide 4 sekme (K-26).
import Link from 'next/link';
import { LazyLink, isHeavyRoute } from '@/components/ui/LazyLink';
import { usePathname } from 'next/navigation';
import { Plus } from 'lucide-react';
import { NAV, isActive } from '@/lib/nav';
import { cn } from '@/lib/utils';
import { useIsOwner } from '@/lib/auth/AuthProvider';

export function BottomTabs() {
  const pathname = usePathname();
  const owner = useIsOwner();
  const items = owner ? [NAV[0], NAV[1], null, NAV[2], NAV[3]] : [...NAV];
  return (
    <nav data-chrome="tabs" aria-label="Ana gezinti" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-raised lg:hidden">
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {items.map((n) => {
          const NavL = n && isHeavyRoute(n.href) ? LazyLink : Link;
          return n ? (
            <li key={n.href}>
              <NavL
                href={n.href}
                aria-current={isActive(pathname, n.href) ? 'page' : undefined}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-1 font-sans text-[12px] font-medium transition-[color,transform] duration-150 active:scale-95 motion-reduce:active:scale-100',
                  isActive(pathname, n.href) ? 'text-gold' : 'text-ink-2',
                )}
              >
                <n.icon className="h-6 w-6" aria-hidden strokeWidth={isActive(pathname, n.href) ? 2.2 : 1.7} />
                {n.label}
              </NavL>
            </li>
          ) : (
            <li key="ekle" className="relative flex justify-center">
              <Link
                href="/panel/ekle"
                aria-label="Kitap ekle"
                aria-current={pathname.startsWith('/panel/ekle') ? 'page' : undefined}
                className="absolute -top-3 grid h-14 w-14 place-items-center rounded-full bg-gold text-on-gold shadow-lift ring-4 ring-bg transition-transform active:scale-95"
              >
                <Plus className="h-7 w-7" aria-hidden strokeWidth={2.4} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
