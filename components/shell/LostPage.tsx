'use client';
// 404 ve hata sayfaları (K-36): Vavassore'nin şehir planı üzerinde kandil ışığı. Ana sayfa açılışıyla aynı dil;
// metin kısa ve dürüst, iki yol önerir.
import { useRef, type ReactNode } from 'react';
import { useFinePointer, useReducedMotion } from '@/lib/motion';
import { useLamp, usePlate, VAVASSORE } from '@/lib/plate';
import { cn } from '@/lib/utils';

export function LostPage({ mark, title, children, actions, full = false }: { mark: string; title: string; children: ReactNode; actions: ReactNode; full?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  usePlate(root, VAVASSORE);
  useLamp(root, fine && !reduce);
  return (
    <section ref={root} className={cn('lost', full ? 'min-h-dvh' : 'min-h-[72dvh]')} aria-labelledby="kayip-baslik">
      <div className="page-head-bg" aria-hidden>
        <div className="lamp-light page-head-glow" />
        <div className="page-head-plate" />
        <div className="page-head-plate page-head-lit">
          <div className="lamp-light" />
        </div>
        <div className="lost-scrim" />
      </div>
      <div className="relative z-[1] mx-auto flex max-w-[640px] flex-col items-center px-5 py-16 text-center">
        <p className="lost-mark flex items-center gap-3 text-gold">
          <span className="h-px w-10 bg-gold/60" aria-hidden />
          {mark}
          <span className="h-px w-10 bg-gold/60" aria-hidden />
        </p>
        <h1 id="kayip-baslik" className="mt-5 font-display text-[40px] font-semibold leading-[1.02] text-ink md:text-[56px]">
          {title}
        </h1>
        <div className="mt-4 max-w-[48ch] font-serif text-[17px] leading-relaxed text-ink-2">{children}</div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
      </div>
      <p className="page-head-cap">Giovanni Andrea Vavassore, ≈1535 · Konstantinopolis planı</p>
    </section>
  );
}
