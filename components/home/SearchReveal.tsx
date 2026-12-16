'use client';
// Ana sayfa araması hero'nun altında (K-35): aşağı kaydırınca görünür alana girerken belirir.
// Klavyeyle gelen (odak) ya da hareketi azaltan kullanıcı için hemen görünür. Üst çubuktaki arama her an duruyor.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ScanBarcode } from 'lucide-react';
import { useReducedMotion } from '@/lib/motion';
import { HeroSearch } from './HeroSearch';

export function SearchReveal() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <section
      ref={ref}
      id="ara"
      aria-labelledby="ara-baslik"
      className="search-reveal relative z-[3] mx-auto max-w-[720px] scroll-mt-24 px-4 pb-14 pt-4 text-center md:px-6 md:pb-20"
      data-shown={shown || reduce ? '' : undefined}
      onFocusCapture={() => setShown(true)}
    >
      <p className="t-eyebrow text-gold/90">Bu kitap bende var mı?</p>
      <h2 id="ara-baslik" className="mt-1.5 font-display text-[32px] font-semibold leading-none text-ink md:text-[42px]">
        Kitaplıkta ara
      </h2>
      <HeroSearch className="mt-6 text-left" />
      <p className="mt-2 t-ui-s text-muted">
        Adından, yazarından ya da yayınevinden birkaç harf yeter; yazdıkça raflar cevap verir. Elinde kitap varsa{' '}
        <Link href="/sahaf" className="inline-flex items-center gap-1 font-medium text-gold underline-offset-4 hover:underline">
          <ScanBarcode className="h-4 w-4" aria-hidden />
          barkodunu okut
        </Link>
        .
      </p>
    </section>
  );
}
