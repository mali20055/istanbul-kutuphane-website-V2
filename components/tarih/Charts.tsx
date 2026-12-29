'use client';
// İki küçük grafik: nüfus noktaları (logaritmik; aralarına çizgi yok, tanımlar dönemden döneme değişir) ve
// 1477 tahririndeki hane sayıları. Değerler araştırma §12, §30; etiketler doğrudan işaretlerin yanında.
import { memo, useEffect, useRef } from 'react';
import { HANE_1477, NUFUS } from '@/lib/tarih/film';
import { gsap, setupGsap } from './gsap';
import type { Rects } from './rects';

const nf = new Intl.NumberFormat('tr-TR');
const nf1 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

function short(n: number, label: string): string {
  if (label === '1874') return nf.format(n);
  if (n >= 1_000_000) return `~${nf1.format(n / 1_000_000)} milyon`;
  return `~${nf.format(Math.round(n / 1000))} bin`;
}

function useSequence(on: boolean, reduced: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !on) return;
    setupGsap();
    const items = svg.querySelectorAll<SVGElement>('[data-a]');
    if (reduced) {
      gsap.set(items, { opacity: 1, scale: 1, scaleX: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.4 });
    items.forEach((el) => {
      const at = Number(el.dataset.a);
      if (el.dataset.k === 'bar') tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'perde', transformOrigin: '0% 50%', smoothOrigin: false }, at);
      else if (el.dataset.k === 'dot') tl.fromTo(el, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 50%', smoothOrigin: false }, at);
      else tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6 }, at);
    });
    return () => {
      tl.kill();
    };
  }, [on, reduced]);
  return ref;
}

const box = (r: Rects) => ({ left: r.safe.x, top: r.safe.y, width: r.safe.w, height: r.safe.h });

// Grafikler piksel ölçüsünde çizilir (viewBox = kutunun kendisi): yazılar her ekranda gerçek boyutunda kalır.
const LO = 5;
const HI = Math.log10(2e7);
const t = (n: number) => (Math.log10(n) - LO) / (HI - LO);
const GRID = [
  [1e5, '100 bin'],
  [1e6, '1 milyon'],
  [1e7, '10 milyon'],
] as const;

export const NufusChart = memo(function NufusChart({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useSequence(on, reduced);
  const W = Math.round(rects.safe.w);
  const H = Math.round(Math.min(rects.safe.h, rects.desktop ? 560 : 520));
  const narrow = W < 560;
  const fs = narrow ? 13 : 15;
  const head = (
    <>
      <text className="fd-label" x="0" y="18" data-a="0" style={{ fontSize: fs }}>
        Nüfus
      </text>
      <text className="fd-sub" x={narrow ? 70 : 84} y="18" data-a="0" style={{ fontSize: fs }}>
        {narrow ? 'tahmin ve sayım · logaritmik' : 'tahmin ve sayım · dikey eksen logaritmik'}
      </text>
    </>
  );
  const note = (
    <text className="fd-sub" x="0" y={H - 4} data-a="4.8" style={{ fontSize: narrow ? 12.5 : 14 }}>
      {narrow ? 'Noktalar birleştirilmedi: tanımlar değişir.' : 'Noktalar birleştirilmedi: kaynaklar ve şehrin sınırı dönemden döneme değişir.'}
    </text>
  );
  if (narrow) {
    // Telefonda eksenler yer değiştirir: her dönem bir satır, nüfus soldan sağa (logaritmik)
    const L = 86;
    const R = W - 8;
    const top = 58;
    const rowH = (H - top - 30) / NUFUS.length;
    const xOf = (n: number) => L + t(n) * (R - L);
    return (
      <div className="film-draw" style={{ ...box(rects), height: H }}>
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="İstanbul’un nüfusu, 500’den bugüne">
          {head}
          {GRID.map(([g, l]) => (
            <g key={g} data-a="0.1">
              <line x1={xOf(g)} x2={xOf(g)} y1={top - 6} y2={top + rowH * NUFUS.length} stroke="rgb(217 174 72 / .22)" strokeDasharray="3 5" />
              <text className="fd-dim" x={xOf(g)} y={top - 12} textAnchor="middle" style={{ fill: '#ab977d', fontSize: 12 }}>
                {l}
              </text>
            </g>
          ))}
          {NUFUS.map((p, i) => {
            const y = top + rowH * (i + 0.5);
            const x = xOf(p.n);
            const at = 0.5 + i * 0.4;
            const right = x > R - 90;
            return (
              <g key={p.label}>
                <text className="fd-sub" x={L - 12} y={y + 4.5} textAnchor="end" data-a={at} style={{ fontSize: 13, fontStyle: 'normal' }}>
                  {p.label === '16. yy ortası' ? '16. yy' : p.label}
                </text>
                <circle cx={x} cy={y} r={6} fill={p.label === 'bugün' ? '#f1d27a' : '#d9ae48'} data-a={at} data-k="dot" />
                <text className="fd-dim" x={right ? x - 11 : x + 11} y={y + 4.5} textAnchor={right ? 'end' : 'start'} data-a={at + 0.15} style={{ fontSize: 13 }}>
                  {short(p.n, p.label)}
                </text>
              </g>
            );
          })}
          {note}
        </svg>
      </div>
    );
  }
  const L = 92;
  const R = W - 30;
  const top = 64;
  const bottom = H - 78;
  const yOf = (n: number) => bottom - t(n) * (bottom - top);
  const step = (R - L - 40) / (NUFUS.length - 1);
  return (
    <div className="film-draw" style={{ ...box(rects), top: rects.safe.y + (rects.safe.h - H) / 2, height: H }}>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="İstanbul’un nüfusu, 500’den bugüne">
        {head}
        {GRID.map(([g, l]) => (
          <g key={g} data-a="0.1">
            <line x1={L - 6} x2={R} y1={yOf(g)} y2={yOf(g)} stroke="rgb(217 174 72 / .22)" strokeDasharray="3 6" />
            <text className="fd-dim" x={L - 14} y={yOf(g) + 5} textAnchor="end" style={{ fill: '#ab977d', fontSize: 14 }}>
              {l}
            </text>
          </g>
        ))}
        {NUFUS.map((p, i) => {
          const x = L + 20 + i * step;
          const y = yOf(p.n);
          const at = 0.5 + i * 0.45;
          const [l1, l2] = p.label === '16. yy ortası' ? ['16. yy', 'ortası'] : [p.label, ''];
          return (
            <g key={p.label}>
              <circle cx={x} cy={y} r={7} fill={p.label === 'bugün' ? '#f1d27a' : '#d9ae48'} data-a={at} data-k="dot" />
              <text className="fd-dim" x={x} y={y - 17} textAnchor="middle" data-a={at + 0.15} style={{ fontSize: 15 }}>
                {short(p.n, p.label)}
              </text>
              <text className="fd-sub" x={x} y={bottom + 30} textAnchor="middle" data-a={at} style={{ fontSize: 15, fontStyle: 'normal' }}>
                {l1}
                {l2 ? (
                  <tspan x={x} dy="18">
                    {l2}
                  </tspan>
                ) : null}
              </text>
            </g>
          );
        })}
        {note}
      </svg>
    </div>
  );
});

export const HaneChart = memo(function HaneChart({ on, rects, reduced }: { on: boolean; rects: Rects; reduced: boolean }) {
  const ref = useSequence(on, reduced);
  const total = HANE_1477.reduce((a, b) => a + b.n, 0);
  const max = Math.max(...HANE_1477.map((h) => h.n));
  const W = Math.round(rects.safe.w);
  const narrow = W < 560;
  const top = narrow ? 46 : 56;
  // Satırlar güvenli alana sığacak kadar sıkışır
  const rowH = Math.max(narrow ? 42 : 40, Math.min(narrow ? 58 : 64, Math.floor((rects.safe.h - top - 8) / HANE_1477.length)));
  const H = top + rowH * HANE_1477.length + 8;
  // Masaüstünde ad solda, çubuk sağda; telefonda ad çubuğun üstünde
  const L = narrow ? 0 : 200;
  const valW = narrow ? 112 : 150;
  const fs = narrow ? 13 : 15;
  return (
    <div className="film-draw" style={{ ...box(rects), top: rects.safe.y + Math.max(0, (rects.safe.h - H) / 2), height: H }}>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="1477 tahririnde İstanbul’un hane sayıları">
        <text className="fd-label" x="0" y="20" data-a="0" style={{ fontSize: fs }}>
          1477 tahriri
        </text>
        <text className="fd-sub" x={narrow ? 118 : 148} y="20" data-a="0" style={{ fontSize: fs }}>
          hane sayıları · toplam {nf.format(total)}
        </text>
        {HANE_1477.map((h, i) => {
          const y = top + i * rowH;
          const barY = narrow ? y + 22 : y + 8;
          const w = (h.n / max) * (W - L - valW);
          const at = 0.4 + i * 0.35;
          return (
            <g key={h.k}>
              <text
                className="fd-label"
                x={narrow ? 0 : L - 16}
                y={narrow ? y + 14 : y + 29}
                textAnchor={narrow ? 'start' : 'end'}
                data-a={at}
                style={{ fontSize: narrow ? 12.5 : 14 }}
              >
                {h.k}
              </text>
              <rect x={L} y={barY} width={Math.max(w, 2)} height={narrow ? 24 : 30} rx="2" fill={i === 0 ? '#d9ae48' : 'rgb(217 174 72 / .55)'} data-a={at} data-k="bar" />
              <text className="fd-dim" x={L + Math.max(w, 2) + 12} y={barY + (narrow ? 17 : 21)} data-a={at + 0.7} style={{ fontSize: narrow ? 13.5 : 15 }}>
                {nf.format(h.n)}
                <tspan style={{ fill: '#ab977d' }}> · %{nf1.format((h.n / total) * 100)}</tspan>
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
