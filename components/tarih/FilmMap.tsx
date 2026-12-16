'use client';
// Tek harita, gezen kamera. Yükselti katmanları dünya kabında (CSS dönüşümü), çizgiler tam ekran SVG'de
// (viewBox kamerayla birlikte güncellenir: her ölçekte keskin, çizgi kalınlığı ekranda sabit).
// Çizgiler DrawSVG ile çizilerek gelir; kamera uzak görünümler arasında uzaklaşıp yaklaşarak uçar.
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { MARKS, type LayerId, type MarkId, type Stage } from '@/lib/tarih/film';
import { RASTERS, camTransform, fitCam, mapTiles, metersPerUnit, project, zoomPath, type Cam, type MapTile } from '@/lib/tarih/timeline';
import { isLowPower } from '@/lib/motion';
import { gsap, setupGsap } from './gsap';
import type { Rects } from './rects';

type MapStage = Extract<Stage, { k: 'harita' }>;
type GeoLayer = { d?: string; d2?: string; items?: { label: string; d: string; at: [number, number]; to: [number, number] }[] };
type Geo = { layers: Record<string, GeoLayer> };

/** Katman → çizgi biçimi (film.css). İkinci sınıf d2 (dış sur, hendek) içindir. */
const STYLE: Record<LayerId, [string, string?]> = {
  eskikiyi: ['fm-l-eski'],
  lykos: ['fm-l-su'],
  akropol: ['fm-l-sema'],
  severus: ['fm-l-sema'],
  konstantin: ['fm-l-sema'],
  theodosius: ['fm-l-sur', 'fm-l-sur2'],
  blakherna: ['fm-l-sur'],
  denizsurlari: ['fm-l-sur2'],
  yollar: ['fm-l-yol'],
  galata: ['fm-l-sur', 'fm-l-sur2'],
  zincir: ['fm-l-zincir'],
  gemiler: ['fm-l-gemi'],
  herodot: ['fm-l-herodot'],
  gemikoprusu: ['fm-l-kopru'],
  kopruler: ['fm-l-kopru'],
  galatakoprusu: ['fm-l-kopru'],
  tunel: ['fm-l-zincir'],
  ordular: ['fm-l-ordu'],
};
const ORDER = Object.keys(STYLE) as LayerId[];

let geoCache: Promise<Geo> | null = null;
// Hata önbellekte kalmasın: bir sonraki perdede yeniden denensin
const loadGeo = () =>
  (geoCache ??= fetch('/tarih/geo.json')
    .then((r) => {
      if (!r.ok) throw new Error(`geo.json ${r.status}`);
      return r.json() as Promise<Geo>;
    })
    .catch((e: unknown) => {
      geoCache = null;
      throw e;
    }));

type Label = { key: string; x: number; y: number; label: string; sub?: string; pick?: string };

/** Ölçek çubuğu için "yuvarlak" uzaklık (m): 60–150 px arası. */
function niceDistance(pxPerM: number): number {
  for (const m of [100, 200, 500, 1000, 2000, 5000, 10000]) if (m * pxPerM >= 60) return m;
  return 10000;
}

interface Props {
  on: boolean;
  stage: MapStage | null;
  /** Değişince geçiş başlar (anın kimliği) */
  stageKey: string;
  /** Videodan devralma: haritanın başlayacağı çerçeve */
  from: Cam | null;
  rects: Rects;
  reduced: boolean;
  /** Tıklanabilir işaretler (kapanış haritası): dokunulan yerin kimliği */
  onPick?: (id: string) => void;
}

type Box = [number, number, number, number];
const hit = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const SHIFT: Record<string, string> = { r: '0, -50%', l: '-100%, -50%', up: '-50%, calc(-100% + 4.5px)', down: '-50%, -4.5px' };

/**
 * Yer adlarını yerleştir: nokta yerinde kalır, ad sağa, sola, üste ya da alta konur; görünür adlar ve
 * noktalar birbirinin üstüne binmesin diye ilk çakışmayan yer seçilir (ekranın sağ yanında önce sol).
 */
let markList: { root: HTMLDivElement | null; n: number; els: HTMLElement[] } = { root: null, n: -1, els: [] };
function placeMarks(root: HTMLDivElement | null, tx: number, ty: number, s: number, flipAt: number, W: number, H: number) {
  if (!root) return;
  // Uçuşta her kare çağrılır: etiket listesi yalnız etiket sayısı değişince yeniden toplanır
  if (markList.root !== root || markList.n !== root.childElementCount) {
    markList = { root, n: root.childElementCount, els: [...root.querySelectorAll<HTMLElement>('[data-x]')] };
  }
  const els = markList.els;
  const pts = els.map((el) => [tx + Number(el.dataset.x) * s, ty + Number(el.dataset.y) * s] as const);
  const shown = els.map((el) => el.hasAttribute('data-on'));
  const dots: Box[] = pts.filter((_, i) => shown[i]).map(([X, Y]) => [X - 6, Y - 6, X + 6, Y + 6]);
  const placed: Box[] = [];
  const now = performance.now();
  // Ekranın dışına taşan ad okunmaz: önce hem boş hem ekranda kalan yer aranır (ölçü okunmaz: uçuşta her kare)
  const inside = (b: Box) => b[0] >= 6 && b[2] <= W - 6 && b[1] >= 0 && b[3] <= H;
  els.forEach((el, i) => {
    // Sönmüş adlar (söndükten 1 sn sonra) her karede taşınmaz: uçuşta stil hesabı yalnız görünenler için
    if (!shown[i] && now - Number(el.dataset.offAt || 0) > 1000) return;
    const [X, Y] = pts[i];
    let pos = X > flipAt ? 'l' : 'r';
    if (shown[i]) {
      const sp = el.lastElementChild as HTMLElement | null;
      if (!el.dataset.w && sp && sp.offsetWidth) {
        el.dataset.w = String(sp.offsetWidth);
        el.dataset.h = String(sp.offsetHeight);
      }
      const w = Number(el.dataset.w || 80);
      const h = Number(el.dataset.h || 16);
      const box: Record<string, Box> = {
        r: [X + 12, Y - h / 2, X + 12 + w, Y + h / 2],
        l: [X - 12 - w, Y - h / 2, X - 12, Y + h / 2],
        up: [X - w / 2, Y - 10 - h, X + w / 2, Y - 8],
        down: [X - w / 2, Y + 8, X + w / 2, Y + 10 + h],
      };
      // Üstteki/alttaki ad kenara taşarsa yana kayar (nokta yerinde kalır, yalnız yazı kayar)
      const nudge = (b: Box) => (b[0] < 6 ? 6 - b[0] : b[2] > W - 6 ? W - 6 - b[2] : 0);
      for (const o of ['up', 'down']) {
        const d = nudge(box[o]);
        if (d) box[o] = [box[o][0] + d, box[o][1], box[o][2] + d, box[o][3]];
      }
      const order = pos === 'l' ? ['l', 'up', 'down', 'r'] : ['r', 'up', 'down', 'l'];
      const free = (b: Box) => !placed.some((p) => hit(b, p)) && !dots.some((d) => !(d[0] === X - 6 && d[1] === Y - 6) && hit(b, d));
      pos = order.find((o) => free(box[o]) && inside(box[o])) ?? order.find((o) => free(box[o])) ?? pos;
      placed.push(box[pos]);
      const dx = pos === 'up' || pos === 'down' ? box[pos][0] - (X - w / 2) : 0;
      const want = dx ? `translateX(${dx.toFixed(1)}px)` : '';
      if (sp && sp.style.transform !== want) sp.style.transform = want;
    }
    el.style.transform = `translate3d(${X.toFixed(1)}px, ${Y.toFixed(1)}px, 0) translate(${SHIFT[pos]})`;
    if (el.dataset.pos !== pos) el.dataset.pos = pos;
  });
}

export const FilmMap = memo(function FilmMap({ on, stage, stageKey, from, rects, reduced, onPick }: Props) {
  const worldRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const marksRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<Cam | null>(null);
  const wasOn = useRef(false);
  const flightKey = useRef<string | null>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const rectsRef = useRef(rects);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [seen, setSeen] = useState<Label[]>([]);
  const [tiles, setTiles] = useState<MapTile[]>([]);
  const lowPower = useRef<boolean | null>(null);

  /** Kameranın göreceği yer için ayrıntı karoları: ekranın piksel yoğunluğuna göre (zayıf cihazda daha az). */
  const tilesAt = useCallback((c: Cam) => {
    const r = rectsRef.current;
    const { s, tx, ty } = camTransform(c, r.safe);
    lowPower.current ??= isLowPower();
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower.current ? 1.5 : 2.5);
    const m = 0.04 * Math.max(r.vw, r.vh);
    return mapTiles([(-m - tx) / s, (-m - ty) / s, (r.vw + m - tx) / s, (r.vh + m - ty) / s], s * dpr);
  }, []);

  useEffect(() => {
    let live = true;
    loadGeo()
      .then((g) => live && setGeo(g))
      .catch(() => {}); // çizgisiz harita da okunur; altlık ve etiketler yerinde
    return () => {
      live = false;
    };
  }, []);

  const apply = useCallback((c: Cam) => {
    const r = rectsRef.current;
    const { s, tx, ty } = camTransform(c, r.safe);
    const w = worldRef.current;
    const svg = svgRef.current;
    if (w) w.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    if (svg) {
      svg.setAttribute('viewBox', `${-tx / s} ${-ty / s} ${r.vw / s} ${r.vh / s}`);
      svg.style.setProperty('--k', String(1 / s));
    }
    placeMarks(marksRef.current, tx, ty, s, r.safe.x + r.safe.w * 0.7, r.vw, r.vh);
    const sc = scaleRef.current;
    if (sc) {
      // Ölçek: kameranın merkezindeki enlemde
      const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (c.cy + 6139 * 256)) / (2 ** 14 * 256)))) * 180) / Math.PI;
      const pxPerM = s / metersPerUnit(lat);
      const m = niceDistance(pxPerM);
      sc.style.setProperty('--w', `${Math.round(m * pxPerM)}px`);
      sc.dataset.label = m >= 1000 ? `${m / 1000} km` : `${m} m`;
    }
  }, []);

  /**
   * Uçuşu durdur. `will-change` mutlaka kalkmalı: kalırsa tarayıcı katmanı uçuşun başındaki ölçekte çizilmiş
   * hâliyle büyütmeye devam eder ve harita kalıcı olarak bulanıklaşır.
   */
  const stopFlight = useCallback(() => {
    tween.current?.kill();
    tween.current = null;
    if (worldRef.current) worldRef.current.style.willChange = '';
  }, []);
  useEffect(() => stopFlight, [stopFlight]);

  // Ölçü değişince (döndürme, sinema kipi) görünüme yeniden otur
  useEffect(() => {
    rectsRef.current = rects;
    if (stage && on) {
      stopFlight();
      camRef.current = fitCam(stage.frame ?? stage.view, rects.safe, rects.vw, rects.vh);
      apply(camRef.current);
      setTiles(tilesAt(camRef.current));
    } else if (camRef.current) apply(camRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rects]);

  useEffect(() => {
    if (!on) {
      wasOn.current = false;
      return;
    }
    if (!stage) return;
    setupGsap();
    const r = rectsRef.current;
    const target = fitCam(stage.frame ?? stage.view, r.safe, r.vw, r.vh);
    // Çizgi verisi (geo.json) uçuş sürerken gelirse uçuş baştan başlamasın: yalnız çizgiler ve etiketler eklenir
    const geoOnly = wasOn.current && flightKey.current === stageKey;
    flightKey.current = stageKey;
    if (!geoOnly) stopFlight();
    let start = camRef.current;
    if (!wasOn.current && from) start = from;
    wasOn.current = true;
    let camDur = 0;
    const next = tilesAt(target);
    if (geoOnly) {
      // Uçuş ve karolar olduğu gibi sürer; çizgiler kalan uçuş süresine göre gecikir
      const tw = tween.current;
      camDur = tw ? Math.max(0, tw.duration() - tw.time()) : 0;
    } else if (!start || reduced) {
      camRef.current = target;
      apply(target);
    } else {
      const p = zoomPath(start, target);
      camDur = Math.min(3.6, Math.max(1.2, p.ms * 0.0012));
      const o = { t: 0 };
      const w = worldRef.current;
      if (w) w.style.willChange = 'transform';
      apply(start);
      tween.current = gsap.to(o, {
        t: 1,
        duration: camDur,
        ease: 'kamera',
        onUpdate: () => {
          camRef.current = p.at(o.t);
          apply(camRef.current);
        },
        onComplete: () => {
          if (w) w.style.willChange = '';
          tween.current = null;
        },
      });
    }

    // Etiketler: bu anın işaretleri + ordular
    const now: Label[] = (stage.marks ?? []).map((id: MarkId) => {
      const m = MARKS[id];
      const [x, y] = project(m.ll);
      return { key: id, x, y, label: m.label, sub: 'sub' in m ? m.sub : undefined };
    });
    for (const p of stage.pins ?? []) {
      const [x, y] = project(p.ll);
      now.push({ key: p.key, x, y, label: p.label, sub: p.sub, pick: p.pick });
    }
    const selKeys = new Set((stage.pins ?? []).filter((p) => p.sel).map((p) => p.key));
    if (stage.layers?.includes('ordular') && geo?.layers.ordular?.items) {
      for (const it of geo.layers.ordular.items) now.push({ key: `ordu:${it.label}`, x: it.at[0], y: it.at[1], label: it.label });
    }
    setSeen((old) => {
      const keys = new Set(old.map((l) => l.key));
      const add = now.filter((l) => !keys.has(l.key));
      return add.length ? [...old, ...add] : old;
    });
    // Ayrıntı karoları: hedefinkiler hemen yüklenmeye başlar, eskiler uçuş bitene kadar kalır.
    if (!geoOnly) setTiles((old) => {
      if (!camDur) return next;
      const keys = new Set(next.map((t) => t.key));
      return [...old.filter((t) => !keys.has(t.key)), ...next].sort((a, b) => a.level - b.level);
    });
    const tt = camDur ? window.setTimeout(() => setTiles(next), camDur * 1000 + 300) : 0;
    const nowKeys = new Set(now.map((l) => l.key));
    const delayMarks = reduced ? 0 : camDur * 0.75;
    const tm = window.setTimeout(() => {
      marksRef.current?.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
        el.toggleAttribute('data-on', nowKeys.has(el.dataset.key!));
        el.toggleAttribute('data-sel', selKeys.has(el.dataset.key!));
      });
      if (camRef.current) apply(camRef.current);
    }, delayMarks * 1000);
    marksRef.current?.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
      el.toggleAttribute('data-sel', selKeys.has(el.dataset.key!));
      if (!nowKeys.has(el.dataset.key!) && el.hasAttribute('data-on')) {
        el.removeAttribute('data-on');
        el.dataset.offAt = String(performance.now());
      }
    });

    // Çizgiler
    const vis = new Set(stage.layers ?? []);
    const draw = new Set(stage.draw ?? []);
    const svg = svgRef.current;
    const tweens: gsap.core.Tween[] = [];
    svg?.querySelectorAll<SVGGeometryElement>('[data-layer]').forEach((el) => {
      const id = el.dataset.layer as LayerId;
      const wasShown = !el.hasAttribute('data-off');
      if (!vis.has(id)) {
        el.setAttribute('data-off', '');
        el.removeAttribute('marker-end');
        return;
      }
      el.removeAttribute('data-off');
      const arrow = el.dataset.arrow === '1';
      if (draw.has(id) && !reduced) {
        const i = Number(el.dataset.i ?? 0);
        tweens.push(
          gsap.fromTo(
            el,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              duration: id === 'theodosius' || id === 'herodot' ? 3.2 : id === 'ordular' ? 1.6 : 2.4,
              delay: camDur * 0.55 + i * (id === 'ordular' ? 0.7 : 0.25),
              ease: 'perde',
              onStart: () => el.removeAttribute('marker-end'),
              onComplete: () => arrow && el.setAttribute('marker-end', 'url(#fm-ok)'),
            },
          ),
        );
      } else if (!wasShown || draw.has(id)) {
        gsap.set(el, { drawSVG: '100%' });
        if (arrow) el.setAttribute('marker-end', 'url(#fm-ok)');
      }
    });
    return () => {
      window.clearTimeout(tm);
      window.clearTimeout(tt);
      tweens.forEach((t) => t.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageKey, on, geo]);

  // Yeni etiketler eklenince konumlarını hemen yerleştir
  useEffect(() => {
    if (camRef.current) apply(camRef.current);
  }, [seen, apply]);

  return (
    <div className="absolute inset-0 bg-[#0d1418]">
      <div ref={worldRef} className="fm-world">
        {RASTERS.map((r) => (
          <picture key={r.id}>
            <source type="image/avif" srcSet={`/tarih/harita/${r.id}-${r.px}.avif`} />
            <img
              src={`/tarih/harita/${r.id}-${r.px}.webp`}
              alt=""
              decoding="async"
              draggable={false}
              style={{ left: r.r[0], top: r.r[1], width: r.r[2], height: r.r[3] }}
            />
          </picture>
        ))}
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element -- dünya kabında karo (önceden hazırlanmış AVIF)
          <img
            key={t.key}
            src={t.src}
            alt=""
            decoding="async"
            draggable={false}
            className="fm-tile"
            onLoad={(e) => e.currentTarget.setAttribute('data-ok', '')}
            onError={(e) => e.currentTarget.setAttribute('data-bad', '')}
            style={{ left: t.x, top: t.y, width: t.w, height: t.h }}
          />
        ))}
      </div>
      <svg ref={svgRef} className="fm-svg" preserveAspectRatio="none" aria-hidden>
        <defs>
          <marker id="fm-ok" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fm-arrow" />
          </marker>
        </defs>
        {geo &&
          ORDER.map((id) => {
            const g = geo.layers[id];
            if (!g) return null;
            const [c1, c2] = STYLE[id];
            if (g.items)
              return g.items.map((it, i) => (
                <path key={`${id}${i}`} d={it.d} className={c1} data-layer={id} data-i={i} data-arrow="1" data-off="" />
              ));
            return [
              id === 'gemiler' && g.d ? <path key={`${id}h`} d={g.d} className="fm-l-gemi-hale" data-layer={id} data-off="" /> : null,
              g.d ? <path key={id} d={g.d} className={c1} data-layer={id} data-off="" /> : null,
              g.d2 ? <path key={`${id}2`} d={g.d2} className={c2 ?? c1} data-layer={id} data-i={1} data-off="" /> : null,
            ];
          })}
      </svg>
      <div className="fm-tint" data-t={on && stage?.tint ? stage.tint : ''} />
      {/* Tıklanabilir yerler ekran okuyucuya kapalı: aynı seçim kartta düğme listesi olarak var (Sections, AtlasSection). */}
      <div
        ref={marksRef}
        className="fm-marks"
        aria-hidden
        onClick={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>('[data-pick][data-on]');
          if (el && onPick) onPick(el.dataset.pick!);
        }}
      >
        {seen.map((l) => (
          <div key={l.key} className="fm-mark" data-key={l.key} data-x={l.x} data-y={l.y} data-pick={l.pick}>
            <i />
            <span>
              {l.label}
              {l.sub ? <small>{l.sub}</small> : null}
            </span>
          </div>
        ))}
      </div>
      <div ref={scaleRef} className="fm-scale" aria-hidden style={{ left: rects.safe.x, top: rects.safe.y + rects.safe.h - 18 }} />
    </div>
  );
});
