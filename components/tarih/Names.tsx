'use client';
// Şehrin adları. "Uzaktan": komşu halkların verdiği adlar. "Hepsi": yirmi yedi yüzyılın adları birer birer gelir,
// sonra (Flip) hepsi geri çekilir ve İstanbul ortada kalır. "İstanbul": 1930'da resmîleşen ad.
// Arapça ve Çince adlar harf harf bölünmez (bitişik yazı bozulur): her ad bütün olarak belirir.
import { Fragment, memo, useEffect, useRef } from 'react';
import { ALL_NAMES, OUTER_NAMES } from '@/lib/tarih/film';
import { Flip, gsap, setupGsap } from './gsap';
import type { Rects } from './rects';

const box = (r: Rects) => ({ left: r.safe.x, top: r.safe.y, width: r.safe.w, height: r.safe.h });
const dir = (lang?: string) => (lang === 'ar' ? 'rtl' : undefined);

export const OuterNames = memo(function OuterNames({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    setupGsap();
    const items = el.querySelectorAll('.film-name');
    if (reduced) {
      gsap.set(items, { opacity: 1, y: 0, filter: 'none' });
      return;
    }
    const tw = gsap.fromTo(items, { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.55, ease: 'power2.out', delay: 0.5 });
    return () => {
      tw.kill();
    };
  }, [on, reduced]);
  return (
    <div ref={ref} className="film-names" style={{ ...box(rects), gap: rects.desktop ? '34px 56px' : '18px 26px' }}>
      {OUTER_NAMES.map((n) => (
        <div key={n.n} className="film-name" style={{ width: rects.desktop ? '42%' : '44%' }}>
          <span className="film-eyebrow" style={{ display: 'block', marginBottom: 6, fontSize: 10.5 }}>
            {n.who}
          </span>
          <span lang={n.lang} dir={dir(n.lang)} style={{ fontSize: rects.desktop ? 40 : 25, display: 'block', textWrap: 'balance' }}>
            {/* Sözcük içindeki tireden bölünmesin (al-kubrā) */}
            {n.n.split(' ').map((w, i) => (
              <Fragment key={i}>
                {i ? ' ' : null}
                <span className="whitespace-nowrap">{w}</span>
              </Fragment>
            ))}
          </span>
          <small>{n.gloss}</small>
        </div>
      ))}
    </div>
  );
});

export const AllNames = memo(function AllNames({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    setupGsap();
    el.classList.remove('final');
    const items = [...el.querySelectorAll<HTMLElement>('.film-name')];
    if (reduced) {
      el.classList.add('final');
      // Satır içi opaklık kalmasın: son hâlde öteki adlar CSS ile soluklaşır
      gsap.set(items, { clearProps: 'opacity,transform,filter' });
      return;
    }
    const tl = gsap.timeline({ delay: 0.4 });
    tl.fromTo(items, { opacity: 0, scale: 0.9, filter: 'blur(6px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.8, stagger: 0.24, ease: 'power2.out' });
    tl.add(() => {
      const state = Flip.getState(items, { props: 'opacity,color' });
      gsap.set(items, { clearProps: 'opacity,filter' });
      el.classList.add('final');
      Flip.from(state, { duration: 1.8, ease: 'perde', scale: true, absolute: true, nested: true });
    }, '+=1.2');
    return () => {
      tl.kill();
    };
  }, [on, reduced]);
  return (
    <div ref={ref} className="film-names all-names" style={box(rects)}>
      {ALL_NAMES.map((n, i) => (
        <div key={n.n} className={i === ALL_NAMES.length - 1 ? 'film-name is-son' : 'film-name'}>
          <span lang={n.lang} dir={dir(n.lang)} style={{ fontSize: rects.desktop ? 30 : 21 }}>
            {n.n}
          </span>
          <small>{n.gloss}</small>
        </div>
      ))}
    </div>
  );
});

export const IstanbulName = memo(function IstanbulName({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    setupGsap();
    const [a, b, c] = el.querySelectorAll<HTMLElement>('.in-row');
    const strikes = el.querySelectorAll<HTMLElement>('.in-strike');
    if (reduced) {
      gsap.set([a, b, c], { opacity: 1 });
      gsap.set([a, b], { opacity: 0.4 });
      gsap.set(strikes, { scaleX: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.4 });
    tl.fromTo([a, b], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.5 })
      .fromTo(strikes, { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.3, ease: 'perde' }, '+=0.5')
      .to([a, b], { opacity: 0.4, duration: 0.8 }, '<0.4')
      .fromTo(c, { opacity: 0, scale: 0.94, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power2.out' }, '-=0.2');
    return () => {
      tl.kill();
    };
  }, [on, reduced]);
  const big = rects.desktop ? 128 : 66;
  return (
    <div ref={ref} className="film-names" style={{ ...box(rects), flexDirection: 'column', flexWrap: 'nowrap', gap: 10 }}>
      {[
        ['Κωνσταντινούπολις', 'grc'],
        ['Constantinople', 'fr'],
      ].map(([t, lang]) => (
        <div key={t} className="in-row relative inline-block self-center" style={{ opacity: 0 }}>
          <span lang={lang} className="film-name" style={{ fontSize: rects.desktop ? 44 : 28, color: 'var(--f-ink-2)' }}>
            {t}
          </span>
          <i className="in-strike absolute left-[-4%] top-[54%] h-[2px] w-[108%] origin-left bg-[#e8826f]" style={{ transform: 'scaleX(0)' }} aria-hidden />
        </div>
      ))}
      <div className="in-row" style={{ opacity: 0, marginTop: rects.desktop ? 18 : 10 }}>
        <span className="film-name" style={{ fontSize: big, color: 'var(--f-gold-bright)', fontWeight: 700, letterSpacing: '-0.01em' }}>
          İstanbul
        </span>
        <small className="film-name" style={{ display: 'block' }}>
          <small style={{ fontSize: 14 }}>1930’dan beri resmî adı</small>
        </small>
      </div>
    </div>
  );
});
