'use client';
// Sayaç (MOTION.md İmza 2): sayılar 0'dan değil, bu cihazda SON GÖRÜLEN değerden yenisine sayar.
// Azaltılmış harekette doğrudan yeni sayı.
import { useEffect, useRef } from 'react';
import { formatNumber } from '@/lib/format/number';
import { useReducedMotion } from '@/lib/motion';

export function Odometer({ value, id, className = '' }: { value: number; id?: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const key = id ? `sayac:${id}` : null;
    let from = shown.current;
    if (from == null && key) {
      const saved = Number(localStorage.getItem(key));
      from = Number.isFinite(saved) && localStorage.getItem(key) != null ? saved : Math.round(value * 0.82);
    }
    if (key) localStorage.setItem(key, String(value));
    shown.current = value;
    if (reduced || from == null || from === value) {
      node.textContent = formatNumber(value);
      return;
    }
    // Küçük bir kare döngüsü yeter: ana sayfa bunun için animasyon kitaplığı indirmesin (LazyMotion kararı, K-42)
    const ms = Math.min(1.1, 0.45 + Math.log10(Math.abs(value - from) + 1) * 0.18) * 1000;
    const a = from;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = 1 - (1 - k) ** 5; // easeOutQuint = cubic-bezier(.22, 1, .36, 1)
      node.textContent = formatNumber(Math.round(a + (value - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, id, reduced]);

  return (
    <span ref={el} className={`tabular ${className}`}>
      {formatNumber(value)}
    </span>
  );
}
