'use client';
// Belgesel sayfası: sahne (arkada, sabit) + perdeler (akışta) + seyir araçları.
// Etkin perde ScrollTrigger ile belirlenir; "İzle" kipinde sayfa kendi kendine perde perde ilerler.
// Klavye: boşluk oynat/duraklat, ← → (↑ ↓) önceki/sonraki, F tam ekran, M müzik, Esc çıkış. Telefonda yana kaydırma da sahne değiştirir.
// Fon müziği (music.ts) izlerken çalar; durdurulunca kısılır. Elle gezerken de düğmeyle açılabilir.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CHAPTERS } from '@/lib/tarih/film';
import { buildItems, dwell, totalMinutes } from '@/lib/tarih/timeline';
import { useReducedMotion } from '@/lib/motion';
import { Observer, ScrollTrigger, gsap, setupGsap } from './gsap';
import { measure, type Rects } from './rects';
import { Stage } from './Stage';
import { FilmSection } from './Sections';
import { ChapterSheet, Controls, Rail, chapterStarts, type Mode } from './Chrome';
import { FilmMusic, readMusicPref, writeMusicPref } from './music';
import './film.css';

function typingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

export function Film() {
  const items = useMemo(() => buildItems(), []);
  const starts = useMemo(() => chapterStarts(items), [items]);
  const closing = useMemo(() => items.findIndex((it) => it.id === 'adlar'), [items]);
  const minutes = useMemo(() => totalMinutes(items), [items]);
  const reduced = useReducedMotion();

  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<Mode>('manual');
  const [speed, setSpeed] = useState(1);
  const [sinema, setSinema] = useState(false);
  const [rects, setRects] = useState<Rects | null>(null);
  const [idle, setIdle] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [saveData] = useState(() => typeof navigator !== 'undefined' && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const [musicOn, setMusicOn] = useState(() => typeof window !== 'undefined' && readMusicPref());
  const [musicForced, setMusicForced] = useState(false); // izlemeden, düğmeyle açıldı

  const secs = useRef<(HTMLElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const railFill = useRef<HTMLDivElement>(null);
  const barFill = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const modeRef = useRef<Mode>('manual');
  const nativeFs = useRef(false);
  const auto = useRef(false); // programla kaydırılıyor
  const want = useRef<number | null>(null); // süren yumuşak kaydırmanın hedefi (art arda basışlar birikir)
  const hold = useRef<number | null>(null); // ekran boyu değişirken etkin perde (yanlış perde seçilmesin)
  const holdTimer = useRef(0);
  const lastToggle = useRef(0); // son tam ekran / sinema geçişi
  const musicRef = useRef<FilmMusic | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Sayfa açıkken kök sınıfları
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('film-acik');
    return () => {
      html.classList.remove('film-acik', 'film-sinema', 'film-vt');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  // Ölçüler
  useEffect(() => {
    const m = () => setRects(measure(sinema));
    m();
    window.addEventListener('resize', m);
    return () => window.removeEventListener('resize', m);
  }, [sinema]);

  const targetTop = useCallback((i: number) => {
    const el = secs.current[i];
    if (!el) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = el.offsetHeight;
    const vh = window.innerHeight;
    // Ekrana sığmayan perde (künye) baştan okunur; sığanlar ortalanır
    return Math.max(0, h > vh + 4 ? top : top + (h - vh) / 2);
  }, []);

  /** Perdeye git: yakınsa yumuşak kaydırma, uzaksa (ya da hareket azaltılmışsa) görünüm geçişiyle atla. */
  const goTo = useCallback(
    (i: number, how: 'auto' | 'smooth' | 'jump' = 'auto') => {
      setupGsap();
      const n = Math.min(Math.max(i, 0), items.length - 1);
      const far = Math.abs(n - activeRef.current) > 2;
      const top = targetTop(n);
      gsap.killTweensOf(window);
      if (reduced || how === 'jump' || (how === 'auto' && far)) {
        want.current = null;
        const run = () => {
          flushSync(() => setActive(n));
          activeRef.current = n;
          auto.current = true;
          window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
          requestAnimationFrame(() => (auto.current = false));
        };
        const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void>; ready: Promise<void> } };
        if (!reduced && far && doc.startViewTransition) {
          document.documentElement.classList.add('film-vt');
          const vt = doc.startViewTransition(run);
          // Üst üste atlayınca önceki geçiş atlanır; bu bir hata değil
          vt.ready.catch(() => {});
          vt.finished.catch(() => {}).finally(() => document.documentElement.classList.remove('film-vt'));
        } else run();
        return;
      }
      auto.current = true;
      want.current = n;
      gsap.to(window, {
        scrollTo: {
          y: top,
          autoKill: true,
          onAutoKill: () => {
            auto.current = false;
            want.current = null;
            if (modeRef.current === 'playing') setMode('paused');
          },
        },
        duration: Math.min(1.8, 0.9 + Math.abs(n - activeRef.current) * 0.3),
        ease: 'perde',
        onComplete: () => {
          auto.current = false;
          want.current = null;
        },
      });
    },
    [items.length, reduced, targetTop],
  );
  /** Bir sahne ileri/geri: kaydırma sürerken basılırsa hedeften sayar. */
  const step = useCallback((d: number) => goTo((want.current ?? activeRef.current) + d, 'smooth'), [goTo]);

  // Etkin perde ve ilerleme
  useEffect(() => {
    setupGsap();
    const trs = secs.current.map((el, i) =>
      el
        ? ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (s) => {
              if (s.isActive && hold.current === null) setActive(i);
            },
          })
        : null,
    );
    const prog = ScrollTrigger.create({
      trigger: rootRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        if (railFill.current) railFill.current.style.transform = `scaleY(${s.progress.toFixed(4)})`;
        if (barFill.current) barFill.current.style.transform = `scaleX(${s.progress.toFixed(4)})`;
      },
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // Bağlantıyla gelindiyse (#bolum-...) oraya atla
    const id = decodeURIComponent(location.hash.slice(1));
    const at = id ? items.findIndex((it) => it.id === id) : -1;
    if (at > 0) requestAnimationFrame(() => goTo(at, 'jump'));
    return () => {
      trs.forEach((t) => t?.kill());
      prog.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  /**
   * Ekranın boyu değişince (tam ekran, sinema kipi, pencere, telefonu çevirme) her perde 100svh olduğu için
   * hepsi uzar/kısalır ve aynı kaydırma konumunda başka bir perde görünür. Etkin perdeyi yerinde tut:
   * boyut otururken ScrollTrigger'ın seçtiği perde yok sayılır, sonra etkin perdeye dönülür.
   */
  const keepInPlace = useCallback(() => {
    if (hold.current === null) hold.current = want.current ?? activeRef.current;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      const i = hold.current ?? activeRef.current;
      ScrollTrigger.refresh();
      gsap.killTweensOf(window);
      want.current = null;
      auto.current = true;
      window.scrollTo({ top: targetTop(i), behavior: 'instant' as ScrollBehavior });
      activeRef.current = i;
      setActive(i);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          hold.current = null;
          auto.current = false;
        }),
      );
    }, 260);
  }, [targetTop]);

  // Sinema kipine girip çıkınca yerleşim değişir (üst çubuk gizlenir)
  const prevSinema = useRef(sinema);
  useEffect(() => {
    if (prevSinema.current === sinema) return;
    prevSinema.current = sinema;
    lastToggle.current = performance.now();
    keepInPlace();
  }, [sinema, keepInPlace]);

  // Boyut değişimi. Telefonda adres çubuğu kaydırırken görünüp kaybolur (yalnız yükseklik): ona dokunma.
  useEffect(() => {
    let w = window.innerWidth;
    let h = window.innerHeight;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onResize = () => {
      const dw = window.innerWidth !== w;
      const dh = window.innerHeight !== h;
      w = window.innerWidth;
      h = window.innerHeight;
      if (dw || (dh && (fine || performance.now() - lastToggle.current < 1500))) keepInPlace();
    };
    const onFs = () => {
      lastToggle.current = performance.now();
      keepInPlace();
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFs);
      window.clearTimeout(holdTimer.current);
    };
  }, [keepInPlace]);

  // Bölüm değişince adres çubuğu (paylaşılabilir bağlantı)
  const ci = items[active]?.ci ?? -1;
  useEffect(() => {
    const t = window.setTimeout(() => {
      const url = ci >= 0 && ci < CHAPTERS.length ? `#bolum-${CHAPTERS[ci].id}` : location.pathname;
      if (location.hash !== url) history.replaceState(history.state, '', url);
    }, 400);
    return () => window.clearTimeout(t);
  }, [ci]);

  // İzle kipi: perdede bekle, sonra bir sonrakine geç
  const dwellMs = Math.round(dwell(items[active]) / speed);
  useEffect(() => {
    if (mode !== 'playing') return;
    const t = window.setTimeout(() => {
      if (activeRef.current >= items.length - 1) setMode('manual');
      else goTo(activeRef.current + 1, 'smooth');
    }, dwellMs);
    return () => window.clearTimeout(t);
  }, [mode, active, dwellMs, goTo, items.length]);

  // Elle kaydırma izlemeyi duraklatır
  useEffect(() => {
    if (mode !== 'playing') return;
    const stop = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('.film-ctl, .film-rail')) return;
      setMode('paused');
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchmove', stop, { passive: true });
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
    };
  }, [mode]);

  // Fon müziği: Safari sesi ancak bir dokunuşun içinde başlatır, bu yüzden oynatmayı başlatan olaylarda hazırlanır.
  const primeMusic = useCallback(() => {
    if (musicOn) (musicRef.current ??= new FilmMusic()).prime();
  }, [musicOn]);
  const musicAudible = musicOn && (mode === 'playing' || musicForced);
  useEffect(() => {
    if (musicAudible) (musicRef.current ??= new FilmMusic()).set(true);
    else musicRef.current?.set(false);
  }, [musicAudible]);
  useEffect(() => () => musicRef.current?.dispose(), []);
  // Sekme arka plana geçince belgesel duraklar (müzik başka sekmede çalmaya devam etmesin)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        setMusicForced(false);
        if (modeRef.current === 'playing') setMode('paused');
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const toggleMusic = useCallback(() => {
    const on = !musicOn;
    setMusicOn(on);
    writeMusicPref(on);
    setMusicForced(on && modeRef.current !== 'playing');
    if (on) (musicRef.current ??= new FilmMusic()).prime();
  }, [musicOn]);

  const togglePlay = useCallback(() => {
    const m = modeRef.current;
    setMusicForced(false);
    if (m === 'playing') {
      setMode('paused');
      return;
    }
    primeMusic();
    if (activeRef.current >= items.length - 1) requestAnimationFrame(() => goTo(0, 'jump'));
    else if (m === 'manual') requestAnimationFrame(() => goTo(activeRef.current, 'smooth'));
    setMode('playing');
  }, [goTo, items.length, primeMusic]);

  const enterSinema = useCallback(async () => {
    document.documentElement.classList.add('film-sinema');
    setSinema(true);
    try {
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        nativeFs.current = true;
      }
    } catch {
      nativeFs.current = false; // iPhone: tam ekran yok, uygulama çerçevesi gizlenir (yalancı tam ekran)
    }
  }, []);
  const exitSinema = useCallback(() => {
    document.documentElement.classList.remove('film-sinema');
    setSinema(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    nativeFs.current = false;
  }, []);
  const toggleSinema = useCallback(() => (sinema ? exitSinema() : enterSinema()), [sinema, enterSinema, exitSinema]);

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement && nativeFs.current) {
        nativeFs.current = false;
        document.documentElement.classList.remove('film-sinema');
        setSinema(false);
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Klavye
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typingTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const t = e.target as HTMLElement | null;
      switch (e.key) {
        case ' ':
        case 'Spacebar':
          if (t?.closest('button, a, summary')) return;
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          step(1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          step(-1);
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleSinema();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          toggleMusic();
          break;
        case 'Escape':
          if (sinema) exitSinema();
          else if (modeRef.current === 'playing') setMode('paused');
          break;
        case 'Home':
          e.preventDefault();
          goTo(0, 'jump');
          break;
        case 'End':
          e.preventDefault();
          goTo(items.length - 1, 'jump');
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, step, togglePlay, toggleSinema, toggleMusic, exitSinema, sinema, items.length]);

  // Telefonda yana kaydırma: sonraki / önceki sahne (dikey kaydırma olduğu gibi kalır)
  useEffect(() => {
    setupGsap();
    const obs = Observer.create({
      target: window,
      type: 'touch',
      tolerance: 48,
      lockAxis: true,
      onLeft: () => step(1),
      onRight: () => step(-1),
    });
    return () => obs.kill();
  }, [step]);

  // İzlerken ya da sinema kipinde araçlar 3 sn hareketsizlikte çekilir
  useEffect(() => {
    if (mode !== 'playing' && !sinema) return;
    let t = window.setTimeout(() => setIdle(true), 3000);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), 3000);
    };
    window.addEventListener('pointermove', wake);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      setIdle(false);
    };
  }, [mode, sinema]);

  const setRef = useCallback((i: number) => (el: HTMLElement | null) => void (secs.current[i] = el), []);
  const refs = useMemo(() => items.map((_, i) => setRef(i)), [items, setRef]);
  const play = useCallback(() => {
    primeMusic();
    setMusicForced(false);
    setMode('playing');
    goTo(1, 'smooth');
    // Odak açılıştaki düğmede kalırsa boşluk onu yeniden "tıklar"; odağı oynat/duraklat düğmesine taşı
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.film-ctl .play')?.focus({ preventScroll: true }));
  }, [goTo, primeMusic]);

  const hideChrome = idle && (mode === 'playing' || sinema);
  return (
    <div
      ref={rootRef}
      className={`film${reduced ? ' film-reduced' : ''}${mode === 'paused' ? ' film-paused' : ''}${hideChrome ? ' film-idle' : ''}`}
    >
      {rects ? <Stage items={items} active={active} rects={rects} reduced={reduced} paused={mode === 'paused'} still={reduced || saveData} /> : null}
      <div className="film-flow">
        {items.map((it, i) => (
          <FilmSection key={it.id} item={it} on={i === active} reduced={reduced} setRef={refs[i]} onPlay={play} minutes={minutes} />
        ))}
      </div>
      <div className="film-progress" aria-hidden>
        <i ref={barFill} style={{ transform: 'scaleX(0)' }} />
      </div>
      <Rail items={items} ci={ci} starts={starts} closing={closing} fillRef={railFill} onJump={(i) => goTo(i)} reduced={reduced} />
      <Controls
        mode={mode}
        speed={speed}
        sinema={sinema}
        hidden={hideChrome || (active === 0 && mode === 'manual')}
        dwellMs={dwellMs}
        barKey={`${active}-${speed}`}
        ci={ci}
        onToggle={togglePlay}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onSpeed={setSpeed}
        onSinema={toggleSinema}
        music={musicOn}
        onMusic={toggleMusic}
        onChapters={() => setSheet(true)}
      />
      <ChapterSheet open={sheet} onOpenChange={setSheet} ci={ci} starts={starts} onJump={(i) => goTo(i)} />
      <p className="sr-only" aria-live="polite">
        {mode === 'playing' ? 'Sunum oynatılıyor' : mode === 'paused' ? 'Sunum duraklatıldı' : ''}
      </p>
    </div>
  );
}
