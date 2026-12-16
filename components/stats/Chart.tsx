'use client';
// ECharts kabı (Ö3). Kütüphane ilk grafik ekrana yaklaşınca yüklenir; her grafik de görünür olunca kurulur.
// Renkler tema token'larından okunur, tema değişince yeniden çizilir. Azaltılmış harekette animasyon yok.
// Satır/sütun bandının tamamı tıklanır (yalnız boyalı çubuk değil): ince çubuklarda da kolay vurulur.
import { useEffect, useRef, useState } from 'react';
import type { ECharts } from 'echarts/core';
import type { ChartOption, ChartTheme } from '@/lib/stats/chart-types';
import { useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

type Setup = typeof import('@/lib/stats/echarts-setup');
let loader: Promise<Setup> | null = null;
const loadECharts = () => (loader ??= import('@/lib/stats/echarts-setup'));

function readTheme(width: number): ChartTheme {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string) => cs.getPropertyValue(name).trim();
  return {
    text: v('--text'),
    text2: v('--text-2'),
    muted: v('--text-muted'),
    line: v('--line'),
    lineStrong: v('--line-strong'),
    raised: v('--bg-raised'),
    card: v('--bg-card'),
    c1: v('--chart-1'),
    c2: v('--chart-2'),
    hi: v('--chart-hi'),
    coral: v('--coral'),
    font: getComputedStyle(document.body).fontFamily,
    width,
    dark: document.documentElement.dataset.theme !== 'light',
  };
}

function applyOption(c: ECharts | null, el: HTMLElement | null, build: ChartProps['build'], summary: string, reduced: boolean) {
  if (!c || !el) return;
  const opt = build(readTheme(el.clientWidth));
  c.setOption({ animation: !reduced, animationDuration: 520, animationEasing: 'cubicOut', animationDurationUpdate: 280, ...opt, aria: { enabled: true, label: { description: summary } } });
}

export type ChartProps = {
  /** Seçenek kurucu. Kimliği değişince grafik yeniden çizilir: çağıran `useCallback` ile sarmalı. */
  build: (t: ChartTheme) => ChartOption;
  height: number;
  /** Ekran okuyucu için kısa özet (grafiğin söylediği). */
  summary: string;
  /** Bant tıklaması: kategori sırası. `axis` hangi eksenin kategori olduğunu söyler. */
  onPick?: (index: number) => void;
  axis?: 'x' | 'y';
  className?: string;
};

export function Chart({ build, height, summary, onPick, axis = 'x', className }: ChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const chart = useRef<ECharts | null>(null);
  const reduced = useReducedMotion();
  const latest = useRef({ build, summary, onPick, axis, reduced });
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    latest.current = { build, summary, onPick, axis, reduced };
  });

  useEffect(() => {
    applyOption(chart.current, box.current, build, summary, reduced);
  }, [build, summary, reduced]);

  // Ekrana yaklaşınca kur (uzun sayfada on grafik birden çizilmesin).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const el = box.current;
    if (!el) return;
    let alive = true;
    let ro: ResizeObserver | null = null;
    let mo: MutationObserver | null = null;
    loadECharts()
      .then(({ init }) => {
        if (!alive || !box.current) return;
        const c = init(el, null, { renderer: 'svg' });
        chart.current = c;
        const reapply = () => applyOption(c, el, latest.current.build, latest.current.summary, latest.current.reduced);
        reapply();
        const zr = c.getZr();
        const hit = (x: number, y: number): number | null => {
          if (!c.containPixel({ gridIndex: 0 }, [x, y])) return null;
          const p = c.convertFromPixel({ gridIndex: 0 }, [x, y]) as number[] | number;
          const v = Array.isArray(p) ? (latest.current.axis === 'x' ? p[0] : p[1]) : p;
          return Number.isFinite(v) ? Math.round(v) : null;
        };
        zr.on('click', (e) => {
          const pick = latest.current.onPick;
          if (!pick) return;
          const i = hit(e.offsetX, e.offsetY);
          if (i != null && i >= 0) pick(i);
        });
        zr.on('mousemove', (e) => {
          if (latest.current.onPick) zr.setCursorStyle(hit(e.offsetX, e.offsetY) != null ? 'pointer' : 'default');
        });
        let w = el.clientWidth;
        ro = new ResizeObserver(() => {
          if (el.clientWidth === w) return c.resize();
          w = el.clientWidth;
          reapply(); // etiket genişlikleri kaba göre
          c.resize();
        });
        ro.observe(el);
        mo = new MutationObserver(reapply);
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      ro?.disconnect();
      mo?.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, [near]);

  return (
    <div className={cn('relative', className)} style={{ height }}>
      <div ref={box} className="absolute inset-0" role="img" aria-label={summary} />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center px-4 text-center t-ui-s text-muted">Grafik yüklenemedi. Aşağıdaki tablo düğmesiyle sayıları görebilirsin.</p>
      ) : null}
    </div>
  );
}

/** Araç ipucu metinleri veriden gelir (kitap, yazar adı): HTML'e kaçışsız girmez. */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
