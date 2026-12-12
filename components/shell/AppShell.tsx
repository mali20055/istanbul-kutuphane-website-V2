'use client';
// Uygulama kabuğu: masaüstü üst çubuk / mobil başlık + alt sekmeler, çevrimdışı şeridi, kısayollar.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TopBar } from './TopBar';
import { MobileHeader } from './MobileHeader';
import { BottomTabs } from './BottomTabs';
import { OfflineBanner } from './OfflineBanner';
import { SyncErrorBanner } from './SyncErrorBanner';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { openSearch } from './shortcuts';
import { useSettingsEffect } from './useSettingsEffect';
import { Finder } from '@/components/search/Finder';
import { GateReveal } from '@/components/gate/GateReveal';

const SHORTCUTS: [string, string][] = [
  ['Ctrl+K', 'Bul: her yerden anlık arama'],
  ['/', 'Arama kutusuna odaklan'],
  ['N', 'Yeni kitap ekle'],
  ['G sonra R', 'Raflara git'],
  ['G sonra P', 'Plana git'],
  ['← / →', 'Detayda önceki / sonraki kitap'],
  ['E', 'Detayda düzenle'],
  ['Ctrl+Enter', 'Formu kaydet'],
  ['Esc', 'Kapat'],
  ['?', 'Bu listeyi aç'],
];

function typingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [help, setHelp] = useState(false);
  const gPressed = useRef(0);
  useSettingsEffect();

  useEffect(() => {
    const nav = (e: Event) => router.push((e as CustomEvent<string>).detail);
    window.addEventListener('kitaplik:navigate', nav);
    return () => window.removeEventListener('kitaplik:navigate', nav);
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || typingTarget(e.target) || document.querySelector('[role="dialog"]')) return;
      if (e.key === '/') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '?') {
        setHelp(true);
      } else if (e.key === 'n' || e.key === 'N') {
        if (!pathname.startsWith('/ekle')) router.push('/ekle');
      } else if (e.key === 'g' || e.key === 'G') {
        gPressed.current = Date.now();
      } else if (Date.now() - gPressed.current < 1200) {
        if (e.key === 'r' || e.key === 'R') router.push('/katalog');
        if (e.key === 'p' || e.key === 'P') router.push('/mekan');
        if (e.key === 'k' || e.key === 'K') router.push('/katip');
        gPressed.current = 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pathname, router]);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="atmosphere" aria-hidden>
        <div className="vignette" />
      </div>
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-m focus:bg-gold focus:px-4 focus:py-2 focus:text-on-gold">
        İçeriğe geç
      </a>
      <TopBar />
      <MobileHeader />
      <OfflineBanner />
      <SyncErrorBanner />
      <main id="icerik" className="relative z-[1] flex-1 pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-16">
        {children}
      </main>
      <BottomTabs />
      <Finder />
      <GateReveal />
      <ResponsiveDialog open={help} onOpenChange={setHelp} title="Klavye kısayolları">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 pb-2">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt>
                <kbd className="rounded-xs border border-line-strong bg-card px-2 py-0.5 font-sans text-sm text-ink">{k}</kbd>
              </dt>
              <dd className="text-[15px] text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
      </ResponsiveDialog>
    </div>
  );
}
