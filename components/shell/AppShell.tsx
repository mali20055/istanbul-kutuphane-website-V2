'use client';
// Uygulama kabuğu: masaüstü üst çubuk / mobil başlık + alt sekmeler, çevrimdışı şeridi, kısayollar.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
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
import { useIsOwner } from '@/lib/auth/AuthProvider';
import { Colophon } from './Colophon';
import { ClientOnly } from './ClientOnly';

const SHORTCUTS: [string, string][] = [
  ['Ctrl+K', 'Bul: her yerden anlık arama'],
  ['/', 'Arama kutusuna odaklan'],
  ['G sonra E', 'Envantere git'],
  ['G sonra M', 'Kütüphaneye git'],
  ['← / →', 'Detayda önceki / sonraki kitap'],
  ['Esc', 'Kapat'],
  ['?', 'Bu listeyi aç'],
];

const quiet = (p: string) => p.startsWith('/katip') || p.startsWith('/panel/sayim') || p.startsWith('/panel/plan') || p.startsWith('/panel/tarih-3b') || p.startsWith('/tarih') || p.startsWith('/sahaf');

const FILM_KEYS: [string, string][] = [
  ['Boşluk', 'Belgeseli oynat / duraklat'],
  ['← / →', 'Önceki / sonraki sahne'],
  ['F', 'Tam ekran'],
  ['M', 'Fon müziği aç / kapat'],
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
  const owner = useIsOwner();
  const shortcuts: [string, string][] = owner
    ? [...SHORTCUTS.slice(0, 2), ['N', 'Yeni kitap ekle'], ...SHORTCUTS.slice(2, 5), ['E', 'Detayda düzenle'], ['Ctrl+Enter', 'Formu kaydet'], ...SHORTCUTS.slice(5)]
    : SHORTCUTS;
  const helpKeys = pathname.startsWith('/tarih') ? [...FILM_KEYS, ...shortcuts] : shortcuts;
  useSettingsEffect();

  // İlk yüklemenin tören işareti (<html data-intro>, lib/motion/intro.ts) yalnız o sayfa için: başka sayfaya
  // geçilince boyamadan önce kalkar, yeni sayfanın başlığı kendi kararını verir (useCeremony).
  const firstPath = useRef(pathname);
  useLayoutEffect(() => {
    if (pathname !== firstPath.current) delete document.documentElement.dataset.intro;
  }, [pathname]);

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
      } else if ((e.key === 'n' || e.key === 'N') && owner) {
        if (!pathname.startsWith('/panel/ekle')) router.push('/panel/ekle');
      } else if (e.key === 'g' || e.key === 'G') {
        gPressed.current = Date.now();
      } else if (Date.now() - gPressed.current < 1200) {
        if (e.key === 'e' || e.key === 'E') router.push('/katalog');
        if (e.key === 'm' || e.key === 'M') router.push('/mekan');
        if (e.key === 'k' || e.key === 'K') router.push('/katip');
        gPressed.current = 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [owner, pathname, router]);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="atmosphere" aria-hidden />
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-m focus:bg-gold focus:px-4 focus:py-2 focus:text-on-gold">
        İçeriğe geç
      </a>
      <TopBar />
      <MobileHeader />
      {/* Tarayıcı durumuna bağlı parçalar (bağlantı, senkron, oturum töreni, Bul): sunucuda çizilmez.
          Kabuk böylece sunucuda da çizilebilir (belgesel sayfası, K-39). */}
      <ClientOnly fallback={null}>
        <OfflineBanner />
        <SyncErrorBanner />
      </ClientOnly>
      <main id="icerik" className="relative z-[1] flex-1 pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-16">
        {/* Sayfa en az bir ekran boyu: veri yüklenirken görünen altbilgi, içerik gelince aşağı itilmesin (CLS, H22) */}
        {quiet(pathname) ? children : <div className="min-h-[100svh]">{children}</div>}
        {/* Künye: araç ekranlarında (Kâtip sohbeti, raf sayımı, 3D plan) değil, okunan sayfalarda */}
        {quiet(pathname) ? null : <Colophon />}
      </main>
      <BottomTabs />
      <ClientOnly fallback={null}>
        <Finder />
        <GateReveal />
      </ClientOnly>
      <ResponsiveDialog open={help} onOpenChange={setHelp} title="Klavye kısayolları">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 pb-2">
          {helpKeys.map(([k, v]) => (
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
