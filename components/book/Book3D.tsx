'use client';
// Üç boyutlu cilt (detay sahnesi, "Raftan bir kitap"): ön kapak + sırt + sayfa kenarı + arka kapak.
// Kalınlık sayfa sayısından, sırt rengi coverColor'dan gelir: her kitap kendi ağırlığında görünür.
// Sürükleyerek çevrilir (fare ve dokunmatik), farede işaretçiye hafifçe yönelir. Bırakınca yaylı döner.
// Azaltılmış harekette düz kapak + ince sırt gölgesi (MOTION.md §6).
import { animate, LazyMotion, useMotionValue, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { Book } from '@/lib/books/schema';
import { Cover } from './Cover';
import { useDisplay } from './Text';
import { useFinePointer, useReducedMotion } from '@/lib/motion';
import { shade } from '@/lib/books/color';

const loadFeatures = () => import('@/lib/motion/features').then((r) => r.default);

const LEATHER = '#3b2617';

type Props = {
  book: Book;
  /** Görsel kaynağı: detayda tam görsel, diğer yerlerde küçük görsel. */
  full?: boolean;
  /** Dinlenme açısı (derece). Pozitif: sol taraftaki sırt görünür. */
  restY?: number;
  /** drag: sürükle-çevir + hover yönelimi; hover: sadece yönelim; none: sabit. */
  interactive?: 'drag' | 'hover' | 'none';
  className?: string;
  priority?: boolean;
  onActivate?: () => void;
  /** Kapak alanına ViewTransition adı (kart → detay dönüşümü). */
  coverSlot?: (cover: React.ReactNode) => React.ReactNode;
};

/** Sayfa sayısı → kalınlık / genişlik oranı. 500 sayfalık 13,5 cm bir kitap ≈ 2,5 cm. */
export function thicknessRatio(pages: number | null): number {
  const p = pages && pages > 0 ? pages : 220;
  return Math.min(0.32, Math.max(0.05, (p / 500) * 0.185));
}

export function Book3D({ book, full, restY = 24, interactive = 'drag', className = '', priority, onActivate, coverSlot }: Props) {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const d = useDisplay();
  const ref = useRef<HTMLDivElement>(null);
  const rotY = useMotionValue(reduced ? 0 : restY);
  const rotX = useMotionValue(reduced ? 0 : 4);
  const sy = useSpring(rotY, { stiffness: 160, damping: 22, mass: 1.1 });
  const sx = useSpring(rotX, { stiffness: 160, damping: 22, mass: 1.1 });
  // Işık: döndükçe kapak üstündeki parıltı kayar.
  const glare = useTransform(sy, [-60, 0, 90], ['90%', '55%', '15%']);
  const drag = useRef<{ x: number; y: number; ry: number; rx: number; moved: boolean } | null>(null);

  useEffect(() => {
    rotY.set(reduced ? 0 : restY);
    rotX.set(reduced ? 0 : 4);
  }, [reduced, restY, rotX, rotY]);

  const t = thicknessRatio(book.pages);
  // coverColor yoksa (küçük kapak üretilmemiş) nötr koyu deri: kapakla çatışmaz.
  const base = book.coverColor ?? LEATHER;
  const spine = shade(base, -0.18);
  const style = { '--t': t, '--spine': spine, '--spine-hi': shade(base, 0.12), '--back': shade(base, -0.3) } as CSSProperties;

  const cover = (
    <Cover book={full ? { ...book, thumbUrl: book.imageUrl || book.thumbUrl } : book} priority={priority} className="!rounded-none" />
  );

  if (reduced) {
    return (
      <div className={`relative ${className}`} style={style}>
        <div className="book-flat shadow-lift">{coverSlot ? coverSlot(cover) : cover}</div>
      </div>
    );
  }

  const canDrag = interactive === 'drag';
  const canHover = interactive !== 'none' && fine;

  return (
    <div
      ref={ref}
      className={`book3d-stage ${canDrag ? 'cursor-grab active:cursor-grabbing touch-pan-y' : ''} ${className}`}
      style={style}
      onPointerDown={
        canDrag
          ? (e) => {
              drag.current = { x: e.clientX, y: e.clientY, ry: rotY.get(), rx: rotX.get(), moved: false };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }
          : undefined
      }
      onPointerMove={(e) => {
        const g = drag.current;
        if (g) {
          const dx = e.clientX - g.x;
          const dy = e.clientY - g.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) g.moved = true;
          rotY.set(Math.max(-70, Math.min(160, g.ry + dx * 0.55)));
          rotX.set(Math.max(-18, Math.min(22, g.rx - dy * 0.2)));
          return;
        }
        if (!canHover || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rotY.set(restY + px * 26);
        rotX.set(4 - py * 12);
      }}
      onPointerUp={() => {
        const g = drag.current;
        drag.current = null;
        if (g && !g.moved) onActivate?.();
        if (g) {
          // Bırakınca dinlenme açısına yaylı dönüş (kitap ağırdır, zıplamaz).
          animate(rotY, restY, { type: 'spring', stiffness: 120, damping: 20, mass: 1.3 });
          animate(rotX, 4, { type: 'spring', stiffness: 120, damping: 20 });
        }
      }}
      onPointerLeave={() => {
        if (drag.current) return;
        rotY.set(restY);
        rotX.set(4);
      }}
      onKeyDown={(e) => {
        if (!canDrag) return;
        if (e.key === 'ArrowLeft') rotY.set(Math.max(-70, rotY.get() - 20));
        if (e.key === 'ArrowRight') rotY.set(Math.min(160, rotY.get() + 20));
      }}
    >
      <LazyMotion features={loadFeatures}>
      <m.div className="book3d" style={{ rotateY: sy, rotateX: sx }}>
        <div className="book3d-face book3d-front">
          {coverSlot ? coverSlot(cover) : cover}
          <span className="book3d-hinge" aria-hidden />
          <m.span className="book3d-glare" aria-hidden style={{ backgroundPositionX: glare }} />
        </div>
        <div className="book3d-face book3d-spine" aria-hidden>
          <span className="book3d-band" />
          <span className="book3d-spine-title">{d.title(book.title)}</span>
          <span className="book3d-band book3d-band-b" />
        </div>
        <div className="book3d-face book3d-pages" aria-hidden />
        <div className="book3d-face book3d-top" aria-hidden />
        <div className="book3d-face book3d-back" aria-hidden />
      </m.div>
      </LazyMotion>
      <div className="book3d-shadow" aria-hidden />
    </div>
  );
}
