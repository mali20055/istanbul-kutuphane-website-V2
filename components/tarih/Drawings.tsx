'use client';
// Mimari çizimler: Ayasofya'nın kubbe sistemi (anlatıdaki sırayla: kemerler → pandantifler → halka → kubbe)
// ve Hipodrom planı. Çizgiler DrawSVG ile çizilir; ölçüler araştırma §7 ve §6'dan.
import { memo, useEffect, useRef } from 'react';
import { gsap, setupGsap, setupGsapMatrix } from './gsap';
import type { Rects } from './rects';

/** Sırayla çizilen öğeler: data-seq adımı, data-k türü (line | fill | label | dot) */
type Extra = (svg: SVGSVGElement, tl: gsap.core.Timeline) => (() => void) | void;
function useDrawSequence(on: boolean, reduced: boolean, step = 1.15, extra?: Extra) {
  const ref = useRef<SVGSVGElement>(null);
  const extraRef = useRef(extra);
  useEffect(() => {
    extraRef.current = extra;
  });
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !on) return;
    setupGsap();
    const lines = svg.querySelectorAll<SVGGeometryElement>('[data-k="line"]');
    const others = svg.querySelectorAll<SVGElement>('[data-k="fill"], [data-k="label"], [data-k="dot"]');
    if (reduced) {
      gsap.set(lines, { drawSVG: '100%' });
      gsap.set(others, { opacity: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.5 });
    gsap.set(lines, { drawSVG: '0%' });
    gsap.set(others, { opacity: 0 });
    svg.querySelectorAll<SVGElement>('[data-seq]').forEach((el) => {
      const at = Number(el.dataset.seq) * step;
      const k = el.dataset.k;
      if (k === 'line') tl.to(el, { drawSVG: '100%', duration: Number(el.dataset.dur ?? 1.3), ease: 'perde' }, at);
      else if (k === 'fill') tl.to(el, { opacity: 1, duration: 1.2, ease: 'power1.out' }, at + 0.8);
      else tl.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, at + 0.5);
    });
    const undo = extraRef.current?.(svg, tl);
    return () => {
      tl.kill();
      undo?.();
    };
  }, [on, reduced, step]);
  return ref;
}

const box = (r: Rects) => ({ left: r.safe.x, top: r.safe.y, width: r.safe.w, height: r.safe.h });

// --- Ayasofya: 1 m ≈ 6,83 birim. Zemin y=560, halka (kubbe eteği, ~41 m) y=280, tepe (55,6 m) y=180, çap ~31 m ---
const CX = 500;
const R = 106;
function meridian(theta: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 10; i++) {
    const phi = (i / 10) * (Math.PI / 2);
    pts.push(`${(CX - R * Math.cos(theta) * Math.cos(phi)).toFixed(1)},${(280 - 100 * Math.sin(phi)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}
const WINDOWS = Array.from({ length: 20 }, (_, i) => {
  const t = (Math.PI * (i + 0.5)) / 20;
  const x = CX - R * Math.cos(t);
  const y = 280 + 16 * Math.sin(t);
  return `M${x.toFixed(1)},${(y - 2).toFixed(1)} v-12`;
}).join(' ');

/** Dar ekran (telefon): çizim büyür, yan etiketler yerine numaralı işaretler ve altta açıklama */
const isNarrow = (r: Rects) => r.safe.w < 560;
const AYA_PARTS = [
  ['Dört büyük kemer', 0.5, 338, 470],
  ['Pandantif', 1.4, 340, 334],
  ['Kırk pencere', 2.4, 372, 262],
  ['Kubbe', 3.4, 426, 184],
] as const;

export const AyasofyaDrawing = memo(function AyasofyaDrawing({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useDrawSequence(on, reduced, 1.6);
  const n = isNarrow(rects);
  return (
    <div className="film-draw" style={box(rects)}>
      <svg
        ref={ref}
        viewBox={n ? '290 120 460 548' : '80 100 840 500'}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Ayasofya'nın kubbe sistemi: dört kemer, pandantifler, kırk pencereli halka ve kubbe"
      >
        <path className="fd-thin" data-k="line" data-seq="0" data-dur="0.8" d="M140,560 H860" />
        {/* 1. dört büyük kemer (önden biri görünür) ve ayaklar */}
        <path className="fd-line" data-k="line" data-seq="0" d="M364,560 V386 H394 V560 M606,560 V386 H636 V560" />
        <path className="fd-line" data-k="line" data-seq="0.4" d="M394,386 A106,106 0 0 1 606,386 M382,386 A118,118 0 0 1 618,386" />
        <path className="fd-thin" data-k="line" data-seq="0.6" d="M364,386 H382 M618,386 H636" />
        {/* 2. pandantifler */}
        <path className="fd-fill" data-k="fill" data-seq="1" d="M364,386 C364,340 376,302 394,280 L420,299 A118,118 0 0 0 382,386 Z M636,386 C636,340 624,302 606,280 L580,299 A118,118 0 0 1 618,386 Z" />
        <path className="fd-line" data-k="line" data-seq="1" d="M364,386 C364,340 376,302 394,280 L420,299 M636,386 C636,340 624,302 606,280 L580,299" />
        {/* 3. kırk pencereli halka */}
        <path className="fd-line" data-k="line" data-seq="2" d="M394,280 A106,16 0 0 0 606,280 A106,16 0 0 0 394,280" />
        <path className="fd-thin" data-k="line" data-seq="2.3" data-dur="1.6" d={WINDOWS} />
        {/* 4. kubbe ve kaburgaları */}
        <path className="fd-fill" data-k="fill" data-seq="3" d={`M394,280 A106,100 0 0 1 606,280 A106,16 0 0 1 394,280 Z`} />
        <path className="fd-line" data-k="line" data-seq="3" data-dur="1.8" d="M394,280 A106,100 0 0 1 606,280" />
        <path className="fd-thin" data-k="line" data-seq="3.3" data-dur="1.6" d={[0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8].map(meridian).join(' ')} />
        {/* ölçüler */}
        <path className="fd-thin" data-k="line" data-seq="3.8" d="M720,560 V180 M712,560 H728 M712,180 H728 M394,150 H606 M394,143 V157 M606,143 V157" />
        <text className="fd-dim" data-k="label" data-seq="3.8" x={n ? 712 : 734} y="374" textAnchor={n ? 'end' : 'start'} style={n ? { fontSize: 19 } : undefined}>
          55,6 m
        </text>
        <text className="fd-dim" data-k="label" data-seq="3.8" x="500" y="138" textAnchor="middle" style={n ? { fontSize: 19 } : undefined}>
          ~31 m
        </text>
        {n ? (
          <>
            {AYA_PARTS.map(([name, seq, x, y], i) => (
              <g key={name} data-k="label" data-seq={seq}>
                <circle cx={x} cy={y} r={14} fill="#140d08" stroke="#d9ae48" strokeWidth={1.5} />
                <text className="fd-label" x={x} y={y + 6.5} textAnchor="middle" style={{ fontSize: 18, letterSpacing: 0 }}>
                  {i + 1}
                </text>
                <text className="fd-sub" x={i % 2 ? 530 : 300} y={i < 2 ? 628 : 658} style={{ fontSize: 19, fontStyle: 'normal' }}>
                  <tspan style={{ fill: '#f1d27a', fontWeight: 700 }}>{i + 1}</tspan> {name}
                </text>
              </g>
            ))}
            <text className="fd-sub" data-k="label" data-seq="4" x="520" y="594" textAnchor="middle" style={{ fontSize: 18 }}>
              Şematik kesit · 537
            </text>
          </>
        ) : null}
        {/* etiketler */}
        <g data-k="label" data-seq="0.5" display={n ? 'none' : undefined}>
          <path className="fd-thin" d="M318,462 H350 L372,440" />
          <text className="fd-label" x="312" y="467" textAnchor="end">
            Dört büyük kemer
          </text>
        </g>
        <g data-k="label" data-seq="1.4" display={n ? 'none' : undefined}>
          <path className="fd-thin" d="M300,340 H360" />
          <text className="fd-label" x="294" y="345" textAnchor="end">
            Pandantif
          </text>
        </g>
        <g data-k="label" data-seq="2.4" display={n ? 'none' : undefined}>
          <path className="fd-thin" d="M300,282 H386" />
          <text className="fd-label" x="294" y="287" textAnchor="end">
            Kırk pencere
          </text>
        </g>
        <g data-k="label" data-seq="3.4" display={n ? 'none' : undefined}>
          <path className="fd-thin" d="M300,214 H412" />
          <text className="fd-label" x="294" y="219" textAnchor="end">
            Kubbe
          </text>
        </g>
        {n ? null : (
          <text className="fd-sub" data-k="label" data-seq="4" x="500" y="592" textAnchor="middle">
            Şematik kesit · 537 · Trallesli Anthemios ve Miletli İsidoros
          </text>
        )}
      </svg>
    </div>
  );
});

// --- Hipodrom planı (araştırma §6): ~450 × 130 m, 1 m ≈ 1,87 birim. Kuzey solda: başlangıç kapıları solda,
// eğri uç (sphendone) sağda (güney), imparator locası doğu kenarda (üstte).
const LAP = 'M140,200 H780 A60,60 0 0 1 780,320 H140 A60,60 0 0 1 140,200 Z';

export const HipodromDrawing = memo(function HipodromDrawing({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useDrawSequence(on, reduced, 1.1, reduced ? undefined : runChariot);
  const n = isNarrow(rects);
  // Dar ekranda yazılar dünya biriminde büyür (çizim ~0,4 ölçekte): ~11–12 piksel
  const L = n ? { fontSize: 30, letterSpacing: '0.06em' } : undefined;
  const S = n ? { fontSize: 26 } : undefined;
  return (
    <div className="film-draw" style={box(rects)}>
      <svg
        ref={ref}
        viewBox={n ? '30 40 920 510' : '40 60 940 480'}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Hipodrom planı: pist, ortadaki set ve üzerindeki anıtlar"
      >
        <path className="fd-fill" data-k="fill" data-seq="0" d="M80,138 H798 A122,122 0 0 1 798,382 H80 Z" />
        <path className="fd-line" data-k="line" data-seq="0" data-dur="2" d="M80,138 H798 A122,122 0 0 1 798,382 H80 Z" />
        <path className="fd-thin" data-k="line" data-seq="0.8" d={Array.from({ length: 12 }, (_, i) => `M80,${157 + i * 19} h16`).join(' ')} />
        <path className="fd-line" data-k="line" data-seq="1" d="M190,254 H700 V266 H190 Z" />
        <path className="fd-line" data-k="line" data-seq="1.3" d="M300,138 v-22 h70 v22" />
        <path className="fd-thin" data-k="line" data-seq="0.4" d="M80,468 H920 M80,460 V476 M920,460 V476" />
        <text className="fd-dim" data-k="label" data-seq="0.4" x="500" y="494" textAnchor="middle" style={S}>
          ~450 × 130 m
        </text>
        <g data-k="label" data-seq="0.6">
          <path className="fd-thin" d={n ? 'M920,104 H870 M878,98 L870,104 L878,110' : 'M930,104 H880 M888,98 L880,104 L888,110'} />
          <text className="fd-sub" x={n ? 895 : 936} y={n ? 84 : 109} textAnchor={n ? 'middle' : 'start'} style={S}>
            kuzey
          </text>
        </g>
        <g data-k="label" data-seq="0.9">
          {n ? (
            <text className="fd-sub" x="62" y="260" textAnchor="middle" transform="rotate(-90 62 260)" style={S}>
              başlangıç kapıları
            </text>
          ) : (
            <text className="fd-sub" x="104" y="124">
              başlangıç kapıları
            </text>
          )}
        </g>
        <g data-k="label" data-seq="1.5">
          <text className="fd-label" x="335" y={n ? 104 : 96} textAnchor="middle" style={L}>
            Kathisma
          </text>
          <text className="fd-sub" x="335" y={n ? 70 : 78} textAnchor="middle" style={S}>
            imparator locası
          </text>
        </g>
        {(
          [
            [330, 'Dikilitaş', n ? 'Karnak’tan · 390' : 'Karnak, MÖ ~1450 · buraya 390’da', 'end', 2],
            [384, 'Yılanlı Sütun', n ? 'Delfi’den' : 'Delfi’den, Plataia ganimeti', 'start', 2.6],
          ] as const
        ).map(([x, name, sub, side, seq]) => {
          const tx = side === 'end' ? 266 : 448;
          return (
            <g key={name} data-k="label" data-seq={seq}>
              <circle cx={x} cy={260} r={6.5} fill="#f1d27a" />
              <path className="fd-thin" d={`M${x},270 L${side === 'end' ? 272 : 442},412`} />
              <text className="fd-label" x={tx} y={n ? 430 : 424} textAnchor={side} style={L}>
                {name}
              </text>
              <text className="fd-sub" x={tx} y={n ? 458 : 442} textAnchor={side} style={S}>
                {sub}
              </text>
            </g>
          );
        })}
        <circle className="hp-araba" r={5} fill="#f6ecd8" opacity={0} cx={0} cy={0} />
        <text className="fd-sub" data-k="label" data-seq="3.4" x="500" y={n ? 536 : 528} textAnchor="middle" style={S}>
          {n ? 'Bugün: Sultanahmet Meydanı · şematik plan' : 'Bugün pistin üstünde Sultanahmet Meydanı (At Meydanı) · şematik plan'}
        </text>
      </svg>
    </div>
  );
});

function runChariot(svg: SVGSVGElement, tl: gsap.core.Timeline) {
  const dot = svg.querySelector('.hp-araba');
  if (!dot) return;
  setupGsapMatrix();
  const run = gsap.to(dot, { motionPath: { path: LAP, alignOrigin: [0.5, 0.5] }, duration: 7, repeat: -1, ease: 'none', paused: true });
  tl.call(
    () => {
      gsap.to(dot, { opacity: 1, duration: 0.6 });
      run.play(0);
    },
    undefined,
    3.6,
  );
  return () => {
    run.kill();
  };
}
