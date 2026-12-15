'use client';
// Salacak'tan tarihî yarımadanın silüeti (gerçek arazi profili, lib/tarih/siluet.ts). Her adımda o dönemin
// yapıları yükselir: önce gövde, sonra kubbe, en son minareler. Kamera silüet boyunca yeni yapılara kayar.
import { memo, useEffect, useMemo, useRef } from 'react';
import { SIL_BUILDINGS, SIL_RIDGE, SIL_STEPS, type SilBuilding, type SilStep } from '@/lib/tarih/siluet';
import { gsap, setupGsap } from './gsap';
import type { Rects } from './rects';

/** Adım başına odak: [merkez x, genişlik] (silüet birimi; 1° = 20) */
const FOCUS: Record<SilStep, [number, number]> = {
  bizans: [560, 1000], // bütün silüet: Ayasofya'dan Galata'ya
  fatih: [520, 760],
  bayezid: [600, 600],
  sinan: [850, 560], // Şehzade, Süleymaniye, Rüstem Paşa … Mihrimah (Edirnekapı)
  sultanahmet: [300, 520],
  yenicami: [420, 700],
};
const FIRE_FOCUS: [number, number] = [580, 1180];
/** Telefonda dar ekran: sırtın arkasında kalan (etiketsiz) yapılar yerine yeni gelenlere odaklan. */
const FOCUS_NARROW: Partial<Record<SilStep, [number, number]>> = {
  sinan: [680, 430], // Şehzade, Süleymaniye, Rüstem Paşa
  yenicami: [410, 680], // Sultanahmet'ten Yeni Cami'ye
};
/** Filmdeki sırayla her adımda yeni gelenler (etiketlenir) */
const NEW_STEPS: Record<SilStep, SilStep[]> = {
  bizans: ['bizans'],
  fatih: ['fatih'],
  bayezid: ['fatih', 'bayezid'],
  sinan: ['sinan'],
  sultanahmet: ['sultanahmet'],
  yenicami: ['sultanahmet', 'yenicami'],
};

const idx = (s: SilStep) => SIL_STEPS.indexOf(s);

/** Sırt çizgisinin x'teki yüksekliği (silüet birimi; eksi yukarı) */
const RIDGE_PTS = SIL_RIDGE.slice(1)
  .trim()
  .split(/\s+/)
  .map((p) => p.split(',').map(Number) as [number, number]);
function ridgeAt(x: number): number {
  let prev = RIDGE_PTS[0];
  for (const p of RIDGE_PTS) {
    if (p[0] >= x) return p[0] === prev[0] ? p[1] : prev[1] + ((x - prev[0]) / (p[0] - prev[0])) * (p[1] - prev[1]);
    prev = p;
  }
  return prev[1];
}
/** Kıyıdaki yapılar (Eminönü) tepenin önünde durur: sırttan sonra çizilir. */
const isFront = (b: SilBuilding) => b.base > -12;
/** Sırtın arkasında kalıp kubbesi görünmeyen yapı etiketlenmez (ör. uzaktaki Mihrimah). */
const isHidden = (b: SilBuilding) => !isFront(b) && b.domeR > 0 && b.base - b.domeTop > ridgeAt(b.x);

function domePath(x: number, top: number, r: number, rise: number) {
  return `M${x - r},${top} A${r},${rise} 0 0 1 ${x + r},${top} Z`;
}

function Building({ b }: { b: SilBuilding }) {
  const top = b.base - b.bodyH;
  const rise = Math.max(1, b.domeTop - b.bodyH);
  const tower = b.id === 'galata';
  const column = b.domeR === 0;
  const half = b.domeR * 0.56;
  return (
    <g className="sil-b" data-step={b.step} data-id={b.id}>
      <g className="sil-body">
        <rect x={b.x - b.bodyW / 2} y={top} width={b.bodyW} height={isFront(b) ? Math.max(b.bodyH, 1 - top) : b.bodyH + 60} />
        {!tower && !column ? (
          <>
            {/* Yarım kubbeler: kubbenin iki yanında basamaklanan küçük kubbeler */}
            <path d={domePath(b.x - b.domeR * 1.35, top, half, half * 0.9)} />
            <path d={domePath(b.x + b.domeR * 1.35, top, half, half * 0.9)} />
          </>
        ) : null}
      </g>
      {column ? null : tower ? (
        <path className="sil-dome" d={`M${b.x - b.domeR * 1.15},${top} L${b.x},${b.base - b.domeTop} L${b.x + b.domeR * 1.15},${top} Z`} />
      ) : (
        <g className="sil-dome">
          <path d={domePath(b.x, top, b.domeR, rise)} />
          <line x1={b.x} x2={b.x} y1={top - rise} y2={top - rise - 4.5} />
        </g>
      )}
      {b.mins.map((m, i) => {
        const mx = b.x + m.dx;
        const tip = b.base - m.h;
        const cone = Math.max(5, m.h * 0.12);
        return (
          <g key={i} className="sil-min" data-step={m.step}>
            <rect x={mx - 1.5} y={tip + cone} width={3} height={isFront(b) ? Math.max(m.h - cone, 1 - tip - cone) : m.h - cone + 40} />
            <rect x={mx - 2.6} y={tip + cone + (m.h - cone) * 0.22} width={5.2} height={1.6} />
            <path d={`M${mx - 1.9},${tip + cone} L${mx},${tip} L${mx + 1.9},${tip + cone} Z`} />
          </g>
        );
      })}
    </g>
  );
}

interface Props {
  upto: SilStep;
  fire: boolean;
  on: boolean;
  rects: Rects;
  reduced: boolean;
}

export const Silhouette = memo(function Silhouette({ upto, fire, on, rects, reduced }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const shown = useRef<number>(-1);
  // Kutu bütün alanı kaplar (sırt ve su kenardan kenara); odak, masaüstünde metin sütununun sağına oturur
  const box = { left: 0, top: rects.area.y, width: rects.area.w, height: rects.area.h };
  const focusL = rects.desktop ? rects.safe.x - 40 : 0;
  const focusW = rects.desktop ? rects.safe.w + 40 : rects.area.w;

  const { vb, fx0, fw } = useMemo(() => {
    const narrow = rects.desktop || fire ? undefined : FOCUS_NARROW[upto];
    const [fx, fw0] = fire ? FIRE_FOCUS : (narrow ?? FOCUS[upto]);
    // Telefonda biraz daha yakın (yapılar küçük kalmasın)
    const fw = Math.max(fw0 * (rects.desktop || narrow ? 1 : 0.74), 230 * (focusW / box.height));
    const fx0 = Math.min(Math.max(fx - fw / 2, -12), Math.max(-12, 1172 - fw));
    const k = focusW / fw; // piksel / silüet birimi
    const vbw = box.width / k;
    const vbh = box.height / k;
    const bottom = rects.desktop ? 58 : 30;
    return { vb: `${(fx0 - focusL / k).toFixed(1)} ${(bottom - vbh).toFixed(1)} ${vbw.toFixed(1)} ${vbh.toFixed(1)}`, fx0, fw };
  }, [upto, fire, box.width, box.height, focusL, focusW, rects.desktop]);

  const unit = fw / focusW; // silüet birimi / piksel
  const labels = useMemo(() => {
    if (fire) return [];
    const k = idx(upto);
    const fresh = NEW_STEPS[upto];
    const fs = 11.5 * unit;
    const line = 34 * unit; // ad + yıl satırlarının yüksekliği
    const placed: { x0: number; x1: number; y: number }[] = [];
    return SIL_BUILDINGS.filter((b) => fresh.includes(b.step) && !isHidden(b))
      .sort((a, b) => a.x - b.x)
      .map((b) => {
        const tops = [b.base - b.domeTop, ...b.mins.filter((m) => idx(m.step) <= k).map((m) => b.base - m.h)];
        const top = Math.min(...tops);
        const w = b.name.length * fs * 0.86 + 12 * unit;
        // Odak alanının içinde kalsın (kenarda ad kesilmesin, metin sütununa taşmasın)
        const x = Math.min(Math.max(b.x, fx0 + w / 2 + 8 * unit), fx0 + fw - w / 2 - 8 * unit);
        let y = top - 12 * unit;
        // Yandaki adla çakışıyorsa bir kat yukarı al
        for (const p of placed) if (x - w / 2 < p.x1 && x + w / 2 > p.x0 && Math.abs(p.y - y) < line) y = p.y - line;
        placed.push({ x0: x - w / 2, x1: x + w / 2, y });
        return { id: b.id, x, y, bx: b.x, top, t: b.name, year: b.year };
      });
  }, [upto, fire, unit, fx0, fw]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !on) return;
    setupGsap();
    const k = idx(upto);
    const from = shown.current;
    const first = from < 0;
    if (first) gsap.set(svg.querySelectorAll('.sil-body, .sil-dome, .sil-min'), { transformOrigin: '50% 100%', smoothOrigin: false });
    gsap.to(svg, { attr: { viewBox: vb }, duration: first || reduced ? 0 : 2.6, ease: 'kamera' });
    const tl = gsap.timeline({ delay: first ? 0.5 : 1.1 });
    svg.querySelectorAll<SVGGElement>('.sil-b').forEach((g) => {
      const s = idx(g.dataset.step as SilStep);
      const body = g.querySelector('.sil-body');
      const dome = g.querySelector('.sil-dome');
      const visible = s <= k;
      const fresh = visible && s > from;
      g.toggleAttribute('data-new', fresh);
      if (!visible) {
        gsap.to(g, { opacity: 0, duration: 0.6 });
        return;
      }
      gsap.set(g, { opacity: 1 });
      if (fresh && !reduced) {
        if (body) tl.fromTo(body, { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: 'perde' }, 0.15 * (s - Math.max(from, 0)));
        if (dome) tl.fromTo(dome, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'back.out(1.4)' }, '<0.9');
      } else {
        const els = [body, dome].filter(Boolean);
        if (els.length) gsap.set(els, { scaleY: 1, scale: 1, opacity: 1 });
      }
    });
    const mins = [...svg.querySelectorAll<SVGGElement>('.sil-min')];
    const grow: SVGGElement[] = [];
    mins.forEach((m) => {
      const s = idx(m.dataset.step as SilStep);
      if (s > k) gsap.to(m, { opacity: 0, duration: 0.5 });
      else if (s > from && !reduced) grow.push(m);
      else gsap.set(m, { opacity: 1, scaleY: 1 });
    });
    if (grow.length)
      tl.fromTo(
        grow,
        { scaleY: 0, opacity: 1 },
        { scaleY: 1, duration: 1.2, ease: 'perde', stagger: 0.12 },
        first ? 1.2 : '>-0.4',
      );
    const lbl = svg.querySelectorAll('.sil-label');
    if (lbl.length) tl.fromTo(lbl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, '>-0.3');
    shown.current = k;
    return () => {
      tl.kill();
    };
  }, [upto, on, vb, reduced]);

  return (
    <div className="absolute inset-0 sil-sky" data-fire={fire ? '' : undefined}>
      <svg ref={svgRef} className="absolute" style={box} viewBox={vb} preserveAspectRatio="xMinYMin meet" aria-hidden>
        <defs>
          <radialGradient id="sil-fire" cx="50%" cy="100%" r="70%">
            <stop offset="0" stopColor="#ff8a3d" stopOpacity="0.75" />
            <stop offset="0.45" stopColor="#c2401a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#3a0c04" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect className="sil-glow" x={-1200} y={-420} width={3600} height={440} fill="url(#sil-fire)" />
        <g className="sil-buildings">
          {SIL_BUILDINGS.filter((b) => !isFront(b)).map((b) => (
            <Building key={b.id} b={b} />
          ))}
        </g>
        <path className="sil-ridge" d={`M-1600,0.6 L${SIL_RIDGE.slice(1)} L2600,-107 L2600,90 L-1600,90 Z`} />
        <g className="sil-buildings">
          {SIL_BUILDINGS.filter(isFront).map((b) => (
            <Building key={b.id} b={b} />
          ))}
        </g>
        <rect className="sil-water" x={-1600} y={0.5} width={4200} height={120} />
        {[6, 13, 22, 34, 48].map((y) => (
          <line key={y} className="sil-wave" x1={-1600} x2={2600} y1={y} y2={y} />
        ))}
        {fire
          ? Array.from({ length: 24 }, (_, i) => (
              <circle
                key={i}
                className="sil-spark"
                cx={120 + ((i * 97) % 860)}
                cy={-30 - ((i * 37) % 40)}
                r={1.3}
                style={{ animationDelay: `${(i * 0.37) % 4}s`, animationDuration: `${3.2 + ((i * 53) % 25) / 10}s`, ['--dx' as string]: `${((i * 41) % 60) - 30}px` }}
              />
            ))
          : null}
        {labels.map((l) => (
          <g key={`${l.id}-${upto}`} transform={`translate(${l.x} ${l.y})`}>
            {/* GSAP iç grubu oynatır; konum dış grubun transform'unda kalır */}
            <g className="sil-label">
              {l.top - l.y > 18 * unit || Math.abs(l.x - l.bx) > 4 * unit ? (
                <line className="sil-lead" x1={0} y1={5 * unit} x2={l.bx - l.x} y2={l.top - l.y - 4 * unit} />
              ) : null}
              <text textAnchor="middle" y={-14 * unit} className="sil-name" style={{ fontSize: 11.5 * unit }}>
                {l.t}
              </text>
              <text textAnchor="middle" y={1 * unit} className="sil-year" style={{ fontSize: 13 * unit }}>
                {l.year}
              </text>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
});
