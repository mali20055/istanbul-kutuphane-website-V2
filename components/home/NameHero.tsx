'use client';
// Ana sayfa açılışı (K-35): şehrin adı, kendi kökeninden doğar.
//   εἰς τὴν Πόλιν  →  eis tēn polin ("Şehre")  →  İSTANBUL
// Okunuştaki yedi harf (s t ē n p o l) büyük yazıdaki yerlerine uçar (S T A N B U L); baştaki İ ayrıca
// belirir: Türkçe, iki ünsüzle başlayan sözün önüne ses ekler (istasyon, ızgara). Kaynaklar ve
// ayrıntı: docs/raporlar/istanbul-adi.md, sayfada "Adın hikâyesi".
// Arka plan: Vavassore'nin Konstantinopolis gravürü (≈1535, kamu malı), imleç kandil gibi aydınlatır.
// Tören oturumda bir kez; sonra ve "hareketi azalt"ta son hâli durağan.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ScrollText } from 'lucide-react';
import { useCeremony, useFinePointer, useReducedMotion } from '@/lib/motion';
import { InkText } from '@/components/ui/InkText';
import { NameStory } from './NameStory';
import { useLamp, usePlate, VAVASSORE } from '@/lib/plate';

const GREEK = 'εἰς τὴν Πόλιν';
const LATIN = 'eis tēn polin';
const WORD = 'İSTANBUL';
/** Okunuştaki harf → büyük yazıdaki harf (LATIN dizini, WORD dizini). */
const FLY: ReadonlyArray<readonly [number, number]> = [
  [2, 1], // s → S
  [4, 2], // t → T
  [5, 3], // ē → A
  [6, 4], // n → N
  [8, 5], // p → B
  [9, 6], // o → U
  [10, 7], // l → L
];
const KEEP = new Set(FLY.map(([s]) => s));

type Phase = 'greek' | 'latin' | 'mark' | 'fly' | 'done';

export function NameHero({ eyebrow, children }: { eyebrow: ReactNode; children?: ReactNode }) {
  const ceremony = useCeremony('ad-kokeni');
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const play = ceremony && !reduce;
  // Tören yoksa son hâl. Sunucuda çizilen sayfada karar hidrasyondan hemen sonra gelir (useCeremony, H16):
  // evre bu yüzden play'den türetilir, ilk çizimde verilen bir başlangıç değerine bağlı kalmaz.
  const [run, setPhase] = useState<Phase>('greek');
  const phase: Phase = play ? run : 'done';
  const [story, setStory] = useState(false);
  const root = useRef<HTMLElement>(null);
  const latin = useRef<(HTMLSpanElement | null)[]>([]);
  const word = useRef<(HTMLSpanElement | null)[]>([]);
  const flyLayer = useRef<HTMLDivElement>(null);

  // Zaman çizelgesi
  useEffect(() => {
    if (!play) return;
    const t = [setTimeout(() => setPhase('latin'), 900), setTimeout(() => setPhase('mark'), 1900), setTimeout(() => setPhase('fly'), 2600)];
    return () => t.forEach(clearTimeout);
  }, [play]);

  // Harflerin uçuşu (Web Animations; ek kütüphane yok)
  useEffect(() => {
    if (phase !== 'fly') return;
    let cancelled = false;
    const anims: Animation[] = [];
    const layer = flyLayer.current;
    const host = root.current;
    if (!layer || !host) return setPhase('done');
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      const box = host.getBoundingClientRect();
      const targetEl = word.current[0];
      if (!targetEl) return setPhase('done');
      const cs = getComputedStyle(targetEl);
      const make = (src: HTMLSpanElement | null, dst: HTMLSpanElement, from: string, to: string, delay: number, dur: number) => {
        const d = dst.getBoundingClientRect();
        const el = document.createElement('span');
        el.className = 'name-flyer';
        el.setAttribute('aria-hidden', 'true');
        Object.assign(el.style, {
          left: `${d.left - box.left}px`,
          top: `${d.top - box.top}px`,
          width: `${d.width}px`,
          height: `${d.height}px`,
          fontSize: cs.fontSize,
          lineHeight: `${d.height}px`,
        });
        const a = document.createElement('span');
        a.className = 'name-flyer-from';
        a.textContent = from;
        const b = document.createElement('span');
        b.className = 'name-flyer-to';
        b.textContent = to;
        el.append(a, b);
        layer.append(el);
        const ease = 'cubic-bezier(.65,0,.35,1)';
        if (src) {
          const s = src.getBoundingClientRect();
          const k = s.height / d.height;
          const dx = s.left + s.width / 2 - (d.left + d.width / 2);
          const dy = s.top + s.height / 2 - (d.top + d.height / 2);
          anims.push(
            el.animate(
              [
                { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
                { transform: `translate(${dx * 0.45}px, ${dy * 0.62 - d.height * 0.12}px) scale(${k + (1 - k) * 0.5})`, offset: 0.5 },
                { transform: 'none' },
              ],
              { duration: dur, delay, easing: ease, fill: 'both' },
            ),
            a.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], { duration: dur, delay, fill: 'both' }),
            b.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 1 }], { duration: dur, delay, fill: 'both' }),
          );
        } else {
          // İ: hiçbir harften gelmez, yukarıdan iner (Türkçenin eklediği ses)
          a.remove();
          anims.push(
            el.animate([{ transform: `translateY(${-d.height * 0.35}px)`, opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], {
              duration: dur,
              delay,
              easing: 'cubic-bezier(.16,1,.3,1)',
              fill: 'both',
            }),
          );
        }
      };
      FLY.forEach(([s, d], i) => {
        const dst = word.current[d];
        if (dst) make(latin.current[s] ?? null, dst, LATIN[s]!, WORD[d]!, i * 85, 1350);
      });
      const last = (FLY.length - 1) * 85 + 1350;
      const first = word.current[0];
      if (first) make(null, first, '', WORD[0]!, last - 150, 750);
      void Promise.all(anims.map((x) => x.finished)).then(() => {
        if (!cancelled) setPhase('done');
      }, () => {});
    });
    return () => {
      cancelled = true;
      anims.forEach((x) => x.cancel());
      layer.replaceChildren();
    };
  }, [phase]);

  // Uçuş bitince katman temizlenir (gerçek yazı aynı yerde)
  useEffect(() => {
    if (phase === 'done') flyLayer.current?.replaceChildren();
  }, [phase]);

  // Gravür (boşta yüklenir) ve kandil (fareyle imleci izler; dokunmatikte CSS'teki yavaş gezinti)
  usePlate(root, VAVASSORE, '--map', 'map');
  useLamp(root, fine && !reduce);

  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);

  return (
    <section ref={root} className="name-hero" data-phase={phase} data-played={play ? '' : undefined} aria-labelledby="ad-baslik">
      <div className="name-hero-bg" aria-hidden>
        <div className="lamp-light name-hero-glow" />
        <div className="name-hero-map" />
        <div className="name-hero-map name-hero-lit">
          <div className="lamp-light" />
        </div>
        <div className="name-hero-scrim" />
      </div>

      <div className="relative z-[2] mx-auto flex max-w-[1180px] flex-col items-center px-4 pb-10 pt-8 text-center md:px-6 md:pb-14 md:pt-14">
        <p className="t-eyebrow flex items-center gap-3 text-gold">{eyebrow}</p>

        <p lang="grc" className="name-greek mt-5 md:mt-7">
          <InkText text={GREEK} play={play} />
        </p>

        <p className="name-latin mt-1.5" data-show={at('latin') ? '' : undefined}>
          <span lang="grc-Latn">
            <span className="sr-only">{LATIN}</span>
            <span aria-hidden>
              {[...LATIN].map((ch, i) => (
                <span
                  key={i}
                  ref={(n) => {
                    latin.current[i] = n;
                  }}
                  className={KEEP.has(i) ? 'name-keep' : 'name-drop'}
                >
                  {ch === ' ' ? ' ' : ch}
                </span>
              ))}
            </span>
          </span>
          <span className="name-gloss">
            {' · '}
            <span className="not-italic">“Şehre”</span>
          </span>
        </p>

        <h1 id="ad-baslik" className="mt-3 md:mt-4">
          <span className="sr-only">İstanbul Kitaplığı</span>
          <span className="name-word" aria-hidden>
            {[...WORD].map((ch, i) => (
              <span
                key={i}
                ref={(n) => {
                  word.current[i] = n;
                }}
              >
                {ch}
              </span>
            ))}
            <span className="name-sheen" aria-hidden>
              {WORD}
            </span>
          </span>
          <span className="name-sub" aria-hidden>
            Kitaplığı
          </span>
        </h1>

        <p className="name-story mt-4 max-w-[46ch] font-serif text-[17px] leading-snug text-ink-2 md:text-[19px]">
          Bizanslılar için burası yalnızca <span lang="grc">Πόλις</span>, yani Şehir’di. “Şehre, Şehir’de” diyen söz halk ağzında{' '}
          <i lang="grc-Latn">stim boli</i> diye söylenirdi; Türkçeye <span className="text-ink">İstanbul</span> olarak geçti.{' '}
          <button type="button" onClick={() => setStory(true)} className="name-story-link inline-flex min-h-11 items-center gap-1.5 align-middle font-sans text-[15px] font-bold text-gold">
            <ScrollText className="h-4 w-4" aria-hidden />
            Adın hikâyesi
          </button>
        </p>

        {children}

        <a href="#ara" className="name-scroll mt-8 inline-flex min-h-11 flex-col items-center gap-1 font-sans text-[14px] font-bold text-ink-2 hover:text-gold md:mt-12">
          Kitaplıkta ara
          <ChevronDown className="name-scroll-arrow h-5 w-5" aria-hidden />
        </a>
      </div>
      <div ref={flyLayer} className="pointer-events-none absolute inset-0 z-[3]" aria-hidden />
      <NameStory open={story} onOpenChange={setStory} />
    </section>
  );
}

const ORDER: Phase[] = ['greek', 'latin', 'mark', 'fly', 'done'];
