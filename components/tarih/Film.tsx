'use client';
// Belgesel sayfası: sahne (arkada, sabit) + perdeler (akışta) + seyir araçları.
// Etkin perde tek bir IntersectionObserver ile belirlenir (ekranın %55'indeki çizgiyi kesen perde); "İzle" kipinde sayfa kendi kendine perde perde ilerler.
// Sesli anlatım (K-86, anlatici.ts): izlerken her perdenin metni okunur; perdenin saati sesin konumudur, ses bitince sıradakine geçilir.
// Klavye: boşluk oynat/duraklat, ← → (↑ ↓) önceki/sonraki, F tam ekran, S anlatım, M müzik, Esc çıkış. Telefonda yana kaydırma da sahne değiştirir.
// Fon müziği (music.ts) izlerken çalar; durdurulunca kısılır. Elle gezerken de düğmeyle açılabilir.
import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CANLI, canliSuresi, UCUS, type CanliId } from '@/lib/tarih/canlandirma';
import type { CanliFilm } from './Canlandirma';
import { CHAPTERS } from '@/lib/tarih/film';
import { buildItems } from '@/lib/tarih/timeline';
import { BAS_ES, filmDakikasi, parcalar, perdeSuresi } from '@/lib/tarih/anlatim';
import { useReducedMotion } from '@/lib/motion';
import { Observer, gsap, setupGsap } from './gsap';
import { measure, type Rects } from './rects';
import { OpeningBackdrop, Stage } from './Stage';
import { FilmSection } from './Sections';
import { ChapterSheet, Controls, Rail, chapterStarts, type Mode } from './Chrome';
import { Anlatici, readAnlatimPref, writeAnlatimPref } from './anlatici';
import { perdeSaati } from './perde-saati';
import { FilmMusic, readMusicPref, writeMusicPref } from './music';
import { IceriGir } from './sahne/IceriGir';
import { sahneDurum, useSahneDurum } from './sahne/durum';
import { filmRead, warmFilmFont } from './fonts';
import './film.css';

function typingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

export function Film() {
  const items = useMemo(() => buildItems(), []);
  const starts = useMemo(() => chapterStarts(items), [items]);
  const closing = useMemo(() => items.findIndex((it) => it.id === 'adlar'), [items]);
  // Bölüm bölüm gruplar. Sunucu ve ilk kare yalnız açılışı ve ilk bölümü çizer; kalan perdeler hemen ardından
  // bölünebilir bir geçişle (startTransition) gelir: 125 perde tek uzun görevde canlanıp ilk animasyonları
  // takılatmaz, sayfanın ilk HTML'i de küçük kalır (K-39). Bağlantıyla gelindiyse goTo önce hepsini çizer.
  const [allSecs, setAllSecs] = useState(false);
  const allRef = useRef(allSecs);
  useEffect(() => {
    allRef.current = allSecs;
    if (!allSecs) startTransition(() => setAllSecs(true));
  }, [allSecs]);
  const groups = useMemo(() => {
    const out: { key: string; at: number[] }[] = [];
    items.forEach((it, i) => {
      const last = out[out.length - 1];
      if (last && items[last.at[0]!]!.ci === it.ci) last.at.push(i);
      else out.push({ key: `g${it.ci}`, at: [i] });
    });
    return out;
  }, [items]);
  const reduced = useReducedMotion();

  const [active, setActive] = useState(0);
  // Programla kayarken sahne, metnin varmasını beklemeden kaydırmayla birlikte değişir (başlık eski görüntünün üstüne binmez)
  const [onden, setOnden] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>('manual');
  const [speed, setSpeed] = useState(1);
  const [sinema, setSinema] = useState(false);
  const [rects, setRects] = useState<Rects | null>(null);
  const [idle, setIdle] = useState(false);
  const [sheet, setSheet] = useState(false);
  // Sayfa sunucuda çizilir (K-39): tarayıcıya özgü değerler ilk çizimden sonra okunur (uyuşmazlık olmasın)
  const [saveData, setSaveData] = useState(false);
  const { gez } = useSahneDurum();
  const [musicOn, setMusicOn] = useState(false);
  const [anlatimOn, setAnlatimOn] = useState(true); // sunucudaki süre de sesli süredir
  const minutes = useMemo(() => filmDakikasi(items, anlatimOn), [items, anlatimOn]);
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- tarayıcı ayarları ilk çizimden sonra okunur */
    setSaveData(!!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    setMusicOn(readMusicPref());
    setAnlatimOn(readAnlatimPref());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  const [musicForced, setMusicForced] = useState(false); // izlemeden, düğmeyle açıldı

  const secs = useRef<(HTMLElement | null)[]>([]);
  const secIndex = useRef(new Map<Element, number>());
  const observer = useRef<IntersectionObserver | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const railFill = useRef<HTMLDivElement>(null);
  const barFill = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const modeRef = useRef<Mode>('manual');
  const nativeFs = useRef(false);
  const auto = useRef(false); // programla kaydırılıyor
  const want = useRef<number | null>(null); // süren yumuşak kaydırmanın hedefi (art arda basışlar birikir)
  const jumpGen = useRef(0); // son atlamanın sırası: yenisi gelince eskisinin yeniden oturtması durur
  const hold = useRef<number | null>(null); // ekran boyu değişirken etkin perde (yanlış perde seçilmesin)
  const holdTimer = useRef(0);
  const lastToggle = useRef(0); // son tam ekran / sinema geçişi
  const musicRef = useRef<FilmMusic | null>(null);
  const anlaticiRef = useRef<Anlatici | null>(null);
  const dwellBar = useRef<HTMLElement>(null);
  const speedRef = useRef(1);

  // Canlandırma videosu (K-89): izlerken anlatımdan sonra kendiliğinden, elle gezerken düğmeyle açılır
  const [film, setFilm] = useState<CanliFilm | null>(null);
  const filmRef = useRef<CanliFilm | null>(null);
  const [canliTakili, setCanliTakili] = useState<readonly CanliId[]>([]);
  const canliDugme = useRef<HTMLElement | null>(null);
  const filmYap = useCallback((f: CanliFilm | null) => {
    filmRef.current = f;
    setFilm(f);
  }, []);
  const filmKapat = useCallback(() => filmRef.current && filmYap(null), [filmYap]);
  const onFilmFaz = useCallback((faz: CanliFilm['faz']) => filmRef.current && filmYap({ ...filmRef.current, faz }), [filmYap]);
  const canliOf = (i: number): CanliId | undefined => {
    const it = items[i];
    return it?.kind === 'beat' ? it.beat.canli : undefined;
  };
  // İzlerken sıradaki video önceden iner; yalnız yakındaki perdelerin videosu takılı kalır (kapanışı da sürsün)
  const simdiki = onden ?? active;
  const oynuyor: Mode = film?.elle ? (film.dur ? 'paused' : 'playing') : mode;
  const izleniyor = mode === 'playing' && !reduced && !saveData;
  const yakinCanli = [simdiki - 1, simdiki, simdiki + 1]
    .map((i) => ({ i, id: canliOf(i) }))
    .filter((x) => x.id && (canliTakili.includes(x.id) || film?.i === x.i || (izleniyor && x.i >= simdiki)))
    .map((x) => x.id!);
  if (yakinCanli.join() !== canliTakili.join()) setCanliTakili(yakinCanli);
  useEffect(() => {
    if (filmRef.current && filmRef.current.i !== simdiki) filmYap(null);
  }, [simdiki, filmYap]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  // Etkin perdenin işareti doğrudan DOM'da: perdeler yeniden çizilmez (Sections.tsx firstOn)
  useLayoutEffect(() => {
    const flow = rootRef.current?.querySelector('.film-flow');
    const el = secs.current[active] ?? document.getElementById(items[active]?.id ?? '');
    flow?.querySelectorAll(':scope > [data-on]').forEach((x) => x !== el && x.removeAttribute('data-on'));
    el?.setAttribute('data-on', '');
    // Kapanış haritası sona gelinene dek Tab sırasında olmasın: yoksa İzle'den Tab basınca sayfa sona atlar
    flow?.querySelectorAll<HTMLElement>(':scope > .film-atlas').forEach((x) => (x.inert = x !== el));
  }, [active, items, allSecs]);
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

  /** Sayfanın adres çubuğuna en son kendi yazdığı adres */
  const kendiAdres = useRef('');
  const targetTop = useCallback((i: number) => {
    // Henüz canlanmamış (hydrate edilmemiş) bölümün ref'i boş olabilir: sunucudan gelen öğe aynı kimlikle orada
    const el = secs.current[i] ?? document.getElementById(items[i]?.id ?? '');
    if (!el) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = el.offsetHeight;
    const vh = window.innerHeight;
    // Ekrana sığmayan perde (kapanış haritası) baştan okunur; sığanlar ortalanır
    return Math.max(0, h > vh + 4 ? top : top + (h - vh) / 2);
  }, [items]);

  /** Perdeye git: yakınsa yumuşak kaydırma, uzaksa (ya da hareket azaltılmışsa) görünüm geçişiyle atla. */
  const goTo = useCallback(
    (i: number, how: 'auto' | 'smooth' | 'jump' = 'auto') => {
      setupGsap();
      const n = Math.min(Math.max(i, 0), items.length - 1);
      // Perdelerin hepsi henüz çizilmediyse (ilk saniye) önce çiz: hedefin yeri bilinsin
      if (!allRef.current && !secs.current[n]) {
        flushSync(() => setAllSecs(true));
        allRef.current = true;
      }
      const far = Math.abs(n - activeRef.current) > 2;
      const top = targetTop(n);
      gsap.killTweensOf(window);
      if (reduced || how === 'jump' || (how === 'auto' && far)) {
        want.current = null;
        setOnden(null);
        const run = () => {
          flushSync(() => setActive(n));
          activeRef.current = n;
          auto.current = true;
          // Atlanan yerin çevresindeki perdeler ilk kez çizilince (content-visibility) gerçek boylarına kavuşur ve
          // hedef kayar; yeri durulana dek (altı kare ve 0,7 sn kıpırtısız, en çok 4 sn) yeniden otur, bu arada
          // gözlemci komşu perdeyi seçmesin.
          // Kullanıcı bu arada kaydırır, tuşa basar ya da başka bir bağlantıya giderse (yeni atlama dahil) bırakılır.
          hold.current = n;
          const gen = ++jumpGen.current;
          window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
          let k = 0;
          const bas = performance.now();
          let sabit = bas;
          let quit = false;
          const href = location.href;
          const stop = () => (quit = true);
          const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'hashchange'] as const;
          evs.forEach((e) => window.addEventListener(e, stop, { passive: true, capture: true }));
          const settle = () => {
            // bağlantıyla başka bir perdeye gidildi (adresi sayfanın kendisi yazdıysa değil)
            if (location.href !== href && location.href !== kendiAdres.current) quit = true;
            const simdi = performance.now();
            const last = quit || gen !== jumpGen.current || (++k >= 6 && simdi - sabit > 700) || simdi - bas > 4000;
            if (!quit && gen === jumpGen.current) {
              const t = Math.min(targetTop(n), document.documentElement.scrollHeight - window.innerHeight);
              if (Math.abs(window.scrollY - t) > 1) {
                window.scrollTo({ top: t, behavior: 'instant' as ScrollBehavior });
                k = 0;
                sabit = simdi;
              }
            }
            if (!last) {
              requestAnimationFrame(settle);
              return;
            }
            evs.forEach((e) => window.removeEventListener(e, stop, { capture: true }));
            if (gen === jumpGen.current) {
              hold.current = null;
              auto.current = false;
            }
          };
          requestAnimationFrame(settle);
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
      setOnden(n);
      const sure = Math.min(1.8, 0.9 + Math.abs(n - activeRef.current) * 0.3);
      const kayma = gsap.to(window, {
        scrollTo: {
          y: top,
          autoKill: true,
          onAutoKill: () => {
            auto.current = false;
            want.current = null;
            setOnden(null);
            if (modeRef.current === 'playing') setMode('paused');
          },
        },
        duration: sure,
        ease: 'perde',
        onComplete: () => {
          auto.current = false;
          want.current = null;
          setActive(n);
          setOnden(null);
        },
      });
      // Kareler yarım saniyeden seyrekse GSAP her karede yalnız 33 ms ilerler, geçiş yarım dakikayı bulur ve
      // belgesel sessizce bekler (K-86). Süresi çoktan dolduysa yerine otursun.
      window.setTimeout(() => {
        if (kayma.isActive()) kayma.progress(1);
      }, sure * 1000 + 1500);
    },
    [items.length, reduced, targetTop],
  );
  /** Bir sahne ileri/geri: kaydırma sürerken basılırsa hedeften sayar. */
  // Uçtaki perdede (ilk/son) aynı yöne adım, perdenin başına geri sarmasın: false döner, tarayıcı kendi kaydırsın
  const step = useCallback(
    (d: number) => {
      const from = want.current ?? activeRef.current;
      const to = Math.min(Math.max(from + d, 0), items.length - 1);
      if (to === from) return false;
      goTo(to, 'smooth');
      return true;
    },
    [goTo, items.length],
  );

  // Etkin perde ve ilerleme.
  // Eskiden her perdeye bir ScrollTrigger kuruluyordu (125 tane): açılışta her biri ölçüm yaptırıyor, yazı tipi
  // gelince hepsi yeniden ölçülüyordu (K-39). Şimdi tek gözlemci: ekranın %55'inde sıfır yükseklikte bir çizgi;
  // o çizgiyi kesen perde etkindir. Ölçüm tarayıcının kendi işi, ana iş parçacığını bekletmez.
  useEffect(() => {
    const crossing = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        // Sınırda iki perde birden değebilir: çizgi hangisinin içindeyse o (yalnız bu turun taze ölçüleriyle)
        let pick = -1;
        for (const e of entries) {
          const i = secIndex.current.get(e.target);
          if (i === undefined) continue;
          if (!e.isIntersecting) {
            crossing.delete(i);
            continue;
          }
          crossing.add(i);
          const r = e.boundingClientRect;
          const line = e.rootBounds?.top ?? 0;
          if (pick < 0 || (r.top <= line && r.bottom > line)) pick = i;
        }
        if (pick < 0) pick = [...crossing].pop() ?? -1;
        if (hold.current !== null || pick < 0) return;
        if (pick !== activeRef.current) setActive(pick);
      },
      { rootMargin: '-55% 0px -45% 0px', threshold: 0 },
    );
    observer.current = io;
    // Perdeler parça parça çizilir: sonradan gelenleri ref geri çağrısı ekler
    secIndex.current.forEach((_, el) => io.observe(el));

    // İlerleme çubukları: kaydırmada, karede bir kez, yalnız transform
    const root = rootRef.current;
    let top = 0;
    let span = 1;
    const measureRoot = () => {
      if (!root) return;
      top = root.getBoundingClientRect().top + window.scrollY;
      span = Math.max(1, root.offsetHeight - window.innerHeight);
    };
    let raf = 0;
    const paint = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / span)).toFixed(4);
      if (railFill.current) railFill.current.style.transform = `scaleY(${p})`;
      if (barFill.current) barFill.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const ro = new ResizeObserver(() => {
      measureRoot();
      onScroll();
    });
    if (root) ro.observe(root);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureRoot);

    // Bağlantıyla gelindiyse (#bolum-...) oraya atla
    const id = decodeURIComponent(location.hash.slice(1));
    const at = id ? items.findIndex((it) => it.id === id) : -1;
    if (at > 0) requestAnimationFrame(() => goTo(at, 'jump'));
    return () => {
      io.disconnect();
      observer.current = null;
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureRoot);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  /**
   * Ekranın boyu değişince (tam ekran, sinema kipi, pencere, telefonu çevirme) her perde 100svh olduğu için
   * hepsi uzar/kısalır ve aynı kaydırma konumunda başka bir perde görünür. Etkin perdeyi yerinde tut:
   * boyut otururken gözlemcinin seçtiği perde yok sayılır, sonra etkin perdeye dönülür.
   */
  const keepInPlace = useCallback(() => {
    if (hold.current === null) hold.current = want.current ?? activeRef.current;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      const i = hold.current ?? activeRef.current;
      gsap.killTweensOf(window);
      want.current = null;
      setOnden(null);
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
      kendiAdres.current = location.href;
    }, 400);
    return () => window.clearTimeout(t);
  }, [ci]);

  useEffect(() => {
    speedRef.current = speed;
    anlaticiRef.current?.setHiz(speed);
  }, [speed]);

  // İzle kipi: perdede bekle, sonra bir sonrakine geç. Tek saat: sesli perdede anlatıcının konumu (ses ağ beklerse
  // saat de bekler), sessiz perdede geçen süre. Duraklat → Devam ve hız değişimi kaldığı yerden sürer.
  const saat = useRef({ at: -1, ms: 0 });
  useEffect(() => {
    if (mode === 'manual' || saat.current.at !== active) saat.current = { at: active, ms: 0 };
    Object.assign(perdeSaati, { id: items[active]!.id, ms: Math.max(0, saat.current.ms - BAS_ES), durum: mode === 'playing' ? 'oynuyor' : mode === 'paused' ? 'durdu' : 'elle' });
    if (filmRef.current && !filmRef.current.elle && filmRef.current.i === active) {
      // Söz bitti, video sürüyor: duraklatma ve devam videoyu ilgilendirir
      filmYap({ ...filmRef.current, dur: mode !== 'playing' });
      return;
    }
    if (mode !== 'playing') return;
    const s = saat.current;
    const item = items[active]!;
    const canli = item.kind === 'beat' && !reduced && !saveData ? item.beat.canli : undefined;
    // Sırayla okunanlar: perdenin metni, ardından “Biliyor muydunuz?” kutusu
    const sozler = anlatimOn ? parcalar(item) : [];
    const toplam = perdeSuresi(item, anlatimOn);
    const anlatici = sozler.length ? (anlaticiRef.current ??= new Anlatici()) : null;
    const sonraki = items[active + 1];
    const sonrakiKlip = anlatimOn && sonraki ? parcalar(sonraki)[0] : undefined;
    let sira = sozler.filter((p) => s.ms >= p.son).length;
    for (const p of sozler.slice(sira)) void anlatici!.hazirla(p.url);
    let konusuyor = false;
    const kutu = secs.current[active]?.querySelector('.film-fact');
    let son = performance.now();

    // Ekrana sığmayan perde (telefonda uzun anlatım + “Biliyor muydunuz?” kutusu) baştan gösterilir, kalan kısmına
    // yavaşça inilir. Kutu sesli okunuyorsa iki adımda: önce metnin sonu, kutunun sözü başlarken kutu görünür.
    const sec = item.kind === 'beat' ? secs.current[active] : null;
    const tasan = () => (sec ? sec.offsetHeight - window.innerHeight : 0);
    const metinTasan = () => {
      const t = sec?.querySelector('.film-text');
      const cubuk = document.querySelector('.film-ctl');
      if (!sec || !t || !cubuk) return 0;
      return Math.min(tasan(), t.getBoundingClientRect().bottom - sec.getBoundingClientRect().top - cubuk.getBoundingClientRect().top + 20);
    };
    const kart = sozler.find((p) => p.kart);
    const inisler = (
      kart
        ? [
            { ms: kart.bas * 0.4, fazla: metinTasan },
            { ms: Math.max(0, kart.bas - 2500), fazla: tasan },
          ]
        : [{ ms: toplam * 0.45, fazla: tasan }]
    ).filter((x) => s.ms < x.ms || (x.ms === 0 && s.ms === 0));
    let tw: gsap.core.Tween | undefined;
    const in_ = (extra: number) => {
      if (extra <= 4 || want.current !== null) return; // sığıyor ya da hâlâ bu perdeye kayılıyor
      const y = sec!.getBoundingClientRect().top + window.scrollY + extra;
      if (reduced) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        return;
      }
      tw?.kill();
      auto.current = true;
      tw = gsap.to(window, {
        scrollTo: { y, autoKill: true },
        duration: Math.min(5, Math.max(2.2, Math.abs(y - window.scrollY) / 70)),
        ease: 'sine.inOut',
        onComplete: () => void (auto.current = false),
        onInterrupt: () => void (auto.current = false),
      });
    };

    const tik = () => {
      const now = performance.now();
      const gecen = Math.min(1000, Math.max(0, now - son)) * speedRef.current;
      son = now;
      const p = sozler[sira];
      if (p && anlatici) {
        if (konusuyor) {
          const d = anlatici.durum(p.url);
          if (d.bitti) s.ms = p.son;
          else if (d.bozuk || d.takildi) s.ms += gecen; // sessiz sürer; ses sonradan gelirse saat ona döner
          else if (d.ms > 0) s.ms = p.bas + d.ms;
          if (d.bitti || ((d.bozuk || d.takildi) && s.ms >= p.son)) {
            konusuyor = false;
            sira++;
          }
        } else {
          s.ms = s.ms < p.bas ? Math.min(p.bas, s.ms + gecen) : s.ms;
          if (s.ms >= p.bas) {
            konusuyor = true;
            anlatici.cal(p.url, s.ms - p.bas, speedRef.current);
            if (sonrakiKlip && sira === sozler.length - 1) void anlatici.hazirla(sonrakiKlip.url);
          }
        }
      } else s.ms += gecen;
      kutu?.toggleAttribute('data-okunuyor', konusuyor && !!sozler[sira]?.kart);
      perdeSaati.ms = Math.max(0, s.ms - BAS_ES);
      // Metinle kutu arasındaki kısa esde müzik yükselip alçalmasın
      musicRef.current?.setKonusma(konusuyor || (sira > 0 && sira < sozler.length));
      if (dwellBar.current) dwellBar.current.style.transform = `scaleX(${Math.min(1, s.ms / (toplam + (canli ? canliSuresi(canli) : 0))).toFixed(4)})`;
      if (inisler[0] && s.ms >= inisler[0].ms) in_(inisler.shift()!.fazla());
      if (s.ms >= toplam) {
        window.clearInterval(sayac);
        if (canli) filmYap({ i: active, id: canli, elle: false, faz: 'bekliyor', dur: false });
        else if (activeRef.current >= items.length - 1) setMode('manual');
        else goTo(activeRef.current + 1, 'smooth');
      }
    };
    // Kare döngüsü değil zamanlayıcı: 3B sahne ekran kartını yorup kareleri seyreltince söz gecikmesin
    const sayac = window.setInterval(tik, 50);
    return () => {
      window.clearInterval(sayac);
      anlatici?.sus();
      kutu?.removeAttribute('data-okunuyor');
      musicRef.current?.setKonusma(false);
      if (tw?.isActive()) tw.kill();
    };
  }, [mode, active, anlatimOn, goTo, items, reduced, saveData, filmYap]);

  // Canlandırma videosunun sonu: izlerken sıradaki perdeye, düğmeyle açıldıysa aynı metne dönülür
  const onFilmBitti = useCallback(() => {
    const f = filmRef.current;
    if (!f) return;
    if (f.elle) {
      filmYap(null);
      canliDugme.current?.focus({ preventScroll: true });
    } else if (f.i >= items.length - 1) {
      filmYap(null);
      setMode('manual');
    } else goTo(f.i + 1, 'smooth'); // perde değişince video da kapanır
  }, [filmYap, goTo, items.length]);
  const filmMs = useRef(0);
  const onFilmKonum = useCallback(
    (ms: number) => {
      const f = filmRef.current;
      filmMs.current = ms;
      if (!f || f.elle || !dwellBar.current) return;
      const once = perdeSuresi(items[f.i]!, anlatimOn);
      const ek = canliSuresi(f.id);
      dwellBar.current.style.transform = `scaleX(${Math.min(1, (once + ('kadraj' in CANLI[f.id] ? UCUS : 0) + ms) / (once + ek)).toFixed(4)})`;
    },
    [items, anlatimOn],
  );
  // Videonun ortam sesi anlatıcının öğesinden çalar (Safari'nin kilidi onda açık); anlatım kapalıysa sessiz
  const filmSes = film?.faz === 'acik' && !film.dur && anlatimOn ? film.id : null;
  useEffect(() => {
    if (!filmSes) return;
    const a = (anlaticiRef.current ??= new Anlatici());
    a.cal(`/tarih/video/canli-${filmSes}.mp3`, filmMs.current, speedRef.current);
    return () => {
      filmMs.current = 0;
      a.sus();
    };
  }, [filmSes]);
  const onCanli = useCallback(
    (perde: string) => {
      const i = items.findIndex((it) => it.id === perde);
      const it = items[i];
      if (it?.kind !== 'beat' || !it.beat.canli) return;
      if (anlatimOn) (anlaticiRef.current ??= new Anlatici()).prime();
      canliDugme.current = document.activeElement as HTMLElement | null;
      if (modeRef.current === 'playing') setMode('paused');
      if (i !== activeRef.current) goTo(i, 'jump');
      filmMs.current = 0;
      filmYap({ i, id: it.beat.canli, elle: true, faz: 'bekliyor', dur: false });
      document.querySelector<HTMLButtonElement>('.film-ctl .play')?.focus({ preventScroll: true });
    },
    [items, anlatimOn, goTo, filmYap],
  );

  // Sahnenin içine girilince belgesel bekler, müzik kısılır (sahnenin kendi sesi duyulsun)
  const [oncekiGez, setOncekiGez] = useState(gez);
  if (oncekiGez !== gez) {
    setOncekiGez(gez);
    if (gez) {
      if (mode === 'playing') setMode('paused');
      setMusicForced(false);
    }
  }
  useEffect(() => {
    if (gez) filmKapat();
  }, [gez, filmKapat]);

  // Elle kaydırma izlemeyi duraklatır, videoyu kapatır (metin geri gelir)
  const filmVar = !!film;
  useEffect(() => {
    if (mode !== 'playing' && !filmVar) return;
    const stop = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('.film-ctl, .film-rail')) return;
      filmKapat();
      if (modeRef.current === 'playing') setMode('paused');
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchmove', stop, { passive: true });
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
    };
  }, [mode, filmVar, filmKapat]);

  // Fon müziği: Safari sesi ancak bir dokunuşun içinde başlatır, bu yüzden oynatmayı başlatan olaylarda hazırlanır.
  const primeMusic = useCallback(() => {
    if (musicOn) {
      const m = (musicRef.current ??= new FilmMusic());
      m.setAnlatim(anlatimOn);
      m.prime();
    }
    if (anlatimOn) (anlaticiRef.current ??= new Anlatici()).prime();
  }, [musicOn, anlatimOn]);
  const musicAudible = musicOn && (mode === 'playing' || musicForced);
  // Elle gezerken müzik tek başına çalar; izlerken anlatımın altında kalır
  const musicAltta = anlatimOn && mode === 'playing';
  useEffect(() => {
    if (musicAudible) {
      const m = (musicRef.current ??= new FilmMusic());
      m.setAnlatim(musicAltta);
      m.set(true);
    } else musicRef.current?.set(false);
  }, [musicAudible, musicAltta]);
  useEffect(
    () => () => {
      musicRef.current?.dispose();
      anlaticiRef.current?.dispose();
      musicRef.current = null;
      anlaticiRef.current = null;
    },
    [],
  );
  // Sekme arka plana geçince belgesel duraklar (müzik başka sekmede çalmaya devam etmesin)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        // Sesi hemen kes: React'in yeniden çizimini beklemeden (telefon kilitlenince de)
        musicRef.current?.set(false);
        anlaticiRef.current?.sus(true);
        setMusicForced(false);
        if (modeRef.current === 'playing') setMode('paused');
        if (filmRef.current?.elle) filmYap({ ...filmRef.current, dur: true });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [filmYap]);
  const toggleMusic = useCallback(() => {
    const on = !musicOn;
    setMusicOn(on);
    writeMusicPref(on);
    setMusicForced(on && modeRef.current !== 'playing');
    if (on) (musicRef.current ??= new FilmMusic()).prime();
  }, [musicOn]);

  const toggleAnlatim = useCallback(() => {
    const on = !anlatimOn;
    setAnlatimOn(on);
    writeAnlatimPref(on);
    if (!on) return;
    saat.current.at = -1; // perdenin ortasında açılırsa cümle ortasından değil, baştan okunur
    (anlaticiRef.current ??= new Anlatici()).prime();
  }, [anlatimOn]);

  const togglePlay = useCallback(() => {
    const m = modeRef.current;
    if (filmRef.current?.elle) {
      filmYap({ ...filmRef.current, dur: !filmRef.current.dur });
      return;
    }
    setMusicForced(false);
    if (m === 'playing') {
      setMode('paused');
      return;
    }
    primeMusic();
    if (activeRef.current >= items.length - 1) requestAnimationFrame(() => goTo(0, 'jump'));
    else if (m === 'manual') requestAnimationFrame(() => goTo(activeRef.current, 'smooth'));
    setMode('playing');
  }, [goTo, items.length, primeMusic, filmYap]);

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
  const lastG = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typingTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const t = e.target as HTMLElement | null;
      // "g" ardından gelen harf kabuğun gezinme kısayoludur (g+M → Mekân); müziği de açıp kapatmasın
      const afterG = Date.now() - lastG.current < 1200;
      lastG.current = e.key === 'g' || e.key === 'G' ? Date.now() : 0;
      switch (e.key) {
        case ' ':
        case 'Spacebar':
          if (t?.closest('button, a, summary')) return;
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          if (step(1)) e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          if (step(-1)) e.preventDefault();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleSinema();
          break;
        case 'm':
        case 'M':
          if (afterG) return;
          e.preventDefault();
          toggleMusic();
          break;
        case 's':
        case 'S':
          if (afterG) return;
          e.preventDefault();
          toggleAnlatim();
          break;
        case 'Escape':
          if (filmRef.current) {
            filmKapat();
            if (modeRef.current === 'playing') setMode('paused');
          } else if (sinema) exitSinema();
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
  }, [goTo, step, togglePlay, toggleSinema, toggleMusic, toggleAnlatim, exitSinema, sinema, items.length, filmKapat]);

  // Okuma harfi önceden yüklenmez; açılış çizildikten sonra boşta indirilir
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(warmFilmFont, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(warmFilmFont, 800);
    return () => window.clearTimeout(t);
  }, []);

  // Telefonda yana kaydırma: sonraki / önceki sahne (dikey kaydırma olduğu gibi kalır)
  useEffect(() => {
    setupGsap();
    let swiped = false;
    const obs = Observer.create({
      target: window,
      type: 'touch',
      tolerance: 48,
      lockAxis: true,
      // Kapanış haritasındaki yer listesi yana kaydırılır; orada kaydırma sahne değiştirmesin
      ignore: '.atlas-list',
      // Bir dokunuşta en çok bir sahne (H12): Observer her 48 px'te yeniden tetiklenir, 300 px'lik bir
      // kaydırma 7 sahne atlatıyordu. Parmak kalkana dek ikinci adım yok.
      onPress: () => {
        swiped = false;
      },
      onRelease: () => {
        swiped = false;
      },
      onLeft: () => {
        if (swiped) return;
        swiped = true;
        step(1);
      },
      onRight: () => {
        if (swiped) return;
        swiped = true;
        step(-1);
      },
    });
    return () => obs.kill();
  }, [step]);

  // İzlerken ya da sinema kipinde araçlar 3 sn hareketsizlikte çekilir
  useEffect(() => {
    if (oynuyor !== 'playing' && !sinema) return;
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
  }, [oynuyor, sinema]);

  const setRef = useCallback(
    (i: number) => (el: HTMLElement | null) => {
      const old = secs.current[i];
      if (old && old !== el) {
        observer.current?.unobserve(old);
        secIndex.current.delete(old);
      }
      secs.current[i] = el;
      if (el) {
        secIndex.current.set(el, i);
        observer.current?.observe(el);
      }
    },
    [],
  );
  const refs = useMemo(() => items.map((_, i) => setRef(i)), [items, setRef]);
  const play = useCallback(() => {
    primeMusic();
    setMusicForced(false);
    setMode('playing');
    goTo(1, 'smooth');
    // Odak açılıştaki düğmede kalırsa boşluk onu yeniden "tıklar"; odağı oynat/duraklat düğmesine taşı
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.film-ctl .play')?.focus({ preventScroll: true }));
  }, [goTo, primeMusic]);
  // Perdelere sabit bir işlev gider (değişen `play` perdeleri yeniden çizdirmesin)
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  }, [play]);
  const onPlay = useCallback(() => playRef.current(), []);
  const onIceri = useCallback((id: string, an: string) => sahneDurum.iceri(id, an), []);
  const onCanliRef = useRef(onCanli);
  useEffect(() => {
    onCanliRef.current = onCanli;
  }, [onCanli]);
  const onCanliSabit = useCallback((perde: string) => onCanliRef.current(perde), []);
  // Kapanış haritasından belgeseldeki ana dön ("Belgeselde izle")
  const goToRef = useRef(goTo);
  useEffect(() => {
    goToRef.current = goTo;
  }, [goTo]);
  const onJump = useCallback(
    (id: string) => {
      const i = items.findIndex((it) => it.id === id);
      if (i >= 0) goToRef.current(i);
    },
    [items],
  );

  // Perdeler bir kez çizilir; etkin perde değişince React onlara dokunmaz
  const flow = useMemo(
    () =>
      (allSecs ? groups : groups.slice(0, 2)).flatMap((g) =>
        g.at.map((i) => <FilmSection key={items[i]!.id} item={items[i]!} setRef={refs[i]!} onPlay={onPlay} onJump={onJump} onIceri={onIceri} onCanli={onCanliSabit} minutes={i ? 0 : minutes} />),
      ),
    [allSecs, groups, items, refs, onPlay, onJump, onIceri, onCanliSabit, minutes],
  );

  const hideChrome = idle && (oynuyor === 'playing' || sinema);
  return (
    <div
      ref={rootRef}
      className={`film ${filmRead.variable}${reduced ? ' film-reduced' : ''}${mode === 'paused' ? ' film-paused' : ''}${hideChrome ? ' film-idle' : ''}${film && film.faz !== 'bekliyor' ? ' film-canli' : ''}`}
    >
      {rects ? <Stage items={items} active={onden ?? active} rects={rects} reduced={reduced} paused={mode === 'paused'} still={reduced || saveData} film={film} canlilar={canliTakili} hiz={speed} onFaz={onFilmFaz} onBitti={onFilmBitti} onKonum={onFilmKonum} /> : <OpeningBackdrop />}
      <div className="film-flow">
        {flow}
      </div>
      <div className="film-progress" aria-hidden>
        <i ref={barFill} style={{ transform: 'scaleX(0)' }} />
      </div>
      <Rail items={items} ci={ci} starts={starts} closing={closing} fillRef={railFill} onJump={(i) => goTo(i)} reduced={reduced} />
      <Controls
        mode={oynuyor}
        speed={speed}
        sinema={sinema}
        hidden={hideChrome || (active === 0 && mode === 'manual')}
        barRef={dwellBar}
        ci={ci}
        onToggle={togglePlay}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onSpeed={setSpeed}
        onSinema={toggleSinema}
        music={musicOn}
        onMusic={toggleMusic}
        anlatim={anlatimOn}
        onAnlatim={toggleAnlatim}
        onChapters={() => setSheet(true)}
      />
      <ChapterSheet open={sheet} onOpenChange={setSheet} ci={ci} starts={starts} onJump={(i) => goTo(i)} speed={speed} onSpeed={setSpeed} />
      <IceriGir />
      <p className="sr-only" aria-live="polite">
        {film?.faz === 'acik' ? `Video oynuyor: ${CANLI[film.id].ad}` : mode === 'playing' ? 'Sunum oynatılıyor' : mode === 'paused' ? 'Sunum duraklatıldı' : ''}
      </p>
    </div>
  );
}
