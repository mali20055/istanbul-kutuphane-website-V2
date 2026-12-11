'use client';
// Sayaç (MOTION.md İmza 2): sayılar 0'dan değil, bu cihazda SON GÖRÜLEN değerden yenisine sayar.
// Azaltılmış harekette doğrudan yeni sayı.
import { animate } from 'motion/react';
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
    const c = animate(from, value, {
      duration: Math.min(1.1, 0.45 + Math.log10(Math.abs(value - from) + 1) * 0.18),
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (node.textContent = formatNumber(Math.round(v))),
    });
    return () => c.stop();
  }, [value, id, reduced]);

  return (
    <span ref={el} className={`tabular ${className}`}>
      {formatNumber(value)}
    </span>
  );
}
