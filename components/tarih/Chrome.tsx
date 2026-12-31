'use client';
// Seyir araçları: kenar çizelgesi (masaüstü), ilerleme çizgisi ve bölüm listesi (telefon), oynatma çubuğu.
import { memo, type RefObject } from 'react';
import { LazyMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ListOrdered, Maximize2, MicVocal, Minimize2, Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { CHAPTERS } from '@/lib/tarih/film';
import type { Item } from '@/lib/tarih/timeline';
import { ResponsiveDialog } from '@/components/ui/Dialog';

export type Mode = 'manual' | 'playing' | 'paused';

/** Bölümlerin akıştaki sırası: künye anının indeksi */
export function chapterStarts(items: Item[]): number[] {
  return CHAPTERS.map((ch) => items.findIndex((it) => it.kind === 'title' && it.chapter.id === ch.id));
}

interface RailProps {
  items: Item[];
  ci: number;
  starts: number[];
  closing: number;
  fillRef: RefObject<HTMLDivElement | null>;
  onJump: (i: number) => void;
  reduced: boolean;
}

const loadMax = () => import('@/lib/motion/features-max').then((r) => r.default);

export const Rail = memo(function Rail({ ci, starts, closing, fillRef, onJump, reduced }: RailProps) {
  const entries = [
    { key: 'acilis', num: '·', label: 'Açılış', dates: '', i: 0, c: -1 },
    ...CHAPTERS.map((ch, c) => ({ key: ch.id, num: ch.num, label: ch.title, dates: ch.dates, i: starts[c], c })),
    { key: 'son', num: '·', label: 'Adlar ve künye', dates: '', i: closing, c: CHAPTERS.length },
  ];
  return (
    <LazyMotion features={loadMax}>
    <nav className="film-rail" aria-label="Bölümler">
      <ol>
        <span className="track" aria-hidden>
          <div ref={fillRef} className="fill" style={{ transform: 'scaleY(0)' }} />
        </span>
        {entries.map((e) => {
          const cur = e.c === ci;
          return (
            <li key={e.key}>
              <button type="button" onClick={() => onJump(e.i)} aria-current={cur ? 'step' : undefined} data-done={e.c < ci ? '' : undefined}>
                <span className="lbl">
                  {e.label}
                  {e.dates ? <small>{e.dates}</small> : null}
                </span>
                <span className="num" aria-hidden>
                  {e.num}
                </span>
                <span className="dot" aria-hidden />
                {cur ? (
                  <m.span layoutId="rail-pin" className="pin" transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }} aria-hidden />
                ) : null}
                <span className="sr-only">
                  {e.c >= 0 && e.c < CHAPTERS.length ? `Bölüm ${e.num}: ` : ''}
                  {e.label}
                  {e.dates ? `, ${e.dates}` : ''}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
    </LazyMotion>
  );
});

const SPEEDS = [0.75, 1, 1.25, 1.5];
const sp = (n: number) => `${new Intl.NumberFormat('tr-TR').format(n)}×`;

interface CtlProps {
  mode: Mode;
  speed: number;
  sinema: boolean;
  hidden: boolean;
  /** Perdenin ilerleme çizgisi: Film her karede doğrudan yazar (belgeselin saati sese bağlı) */
  barRef: RefObject<HTMLElement | null>;
  ci: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSpeed: (n: number) => void;
  onSinema: () => void;
  onChapters: () => void;
  music: boolean;
  onMusic: () => void;
  anlatim: boolean;
  onAnlatim: () => void;
}

export const Controls = memo(function Controls({ barRef, ...p }: CtlProps) {
  const playing = p.mode === 'playing';
  const ch = p.ci >= 0 && p.ci < CHAPTERS.length ? CHAPTERS[p.ci] : null;
  return (
    <div className="film-ctl" data-hide={p.hidden ? '' : undefined} role="toolbar" aria-label="Oynatma">
      <button type="button" onClick={p.onChapters} className="lg:!hidden" aria-label={ch ? `Bölümler: ${ch.num}` : 'Bölümler'}>
        <span className="flex items-center gap-1.5">
          <ListOrdered className="h-5 w-5" aria-hidden />
          <span className="font-caps text-[12px] font-bold tracking-[.1em]">{ch ? ch.num : '·'}</span>
        </span>
      </button>
      <button type="button" onClick={p.onPrev} aria-label="Önceki sahne (←)" className="geri">
        <SkipBack className="h-5 w-5" aria-hidden />
      </button>
      <button type="button" onClick={p.onToggle} className="play" aria-label={playing ? 'Duraklat (boşluk)' : 'İzle (boşluk)'}>
        {playing ? <Pause className="h-5 w-5" fill="currentColor" aria-hidden /> : <Play className="h-5 w-5" fill="currentColor" aria-hidden />}
        <span>{playing ? 'Duraklat' : p.mode === 'paused' ? 'Devam' : 'İzle'}</span>
        {p.mode !== 'manual' ? (
          <span className="bar" aria-hidden>
            <i ref={barRef} />
          </span>
        ) : null}
      </button>
      <button type="button" onClick={p.onNext} aria-label="Sonraki sahne (→)">
        <SkipForward className="h-5 w-5" aria-hidden />
      </button>
      <span className="sep" aria-hidden />
      <button
        type="button"
        onClick={() => p.onSpeed(SPEEDS[(SPEEDS.indexOf(p.speed) + 1) % SPEEDS.length])}
        aria-label={`Hız: ${sp(p.speed)}. Değiştir`}
        className="speed tabular"
      >
        {sp(p.speed)}
      </button>
      <button type="button" onClick={p.onAnlatim} aria-label="Sesli anlatım (S)" aria-pressed={p.anlatim} className="ses">
        <MicVocal className="h-5 w-5" aria-hidden />
      </button>
      <button type="button" onClick={p.onMusic} aria-label="Fon müziği (M)" aria-pressed={p.music} className="ses">
        <Music className="h-5 w-5" aria-hidden />
      </button>
      <button type="button" onClick={p.onSinema} aria-label={p.sinema ? 'Tam ekrandan çık (Esc)' : 'Tam ekran (F)'} aria-pressed={p.sinema}>
        {p.sinema ? <Minimize2 className="h-5 w-5" aria-hidden /> : <Maximize2 className="h-5 w-5" aria-hidden />}
      </button>
    </div>
  );
});

interface SheetProps {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  ci: number;
  starts: number[];
  onJump: (i: number) => void;
  speed: number;
  onSpeed: (n: number) => void;
}

export function ChapterSheet({ open, onOpenChange, ci, starts, onJump, speed, onSpeed }: SheetProps) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="Bölümler" tall>
      {/* Dar telefonda oynatma çubuğuna hız düğmesi sığmaz; hız buradan seçilir (film.css ile aynı sınır) */}
      <div className="mb-3 flex items-center gap-2 min-[420px]:hidden" role="group" aria-label="İzleme hızı">
        <span className="mr-auto font-sans text-[14px] text-muted">Hız</span>
        {SPEEDS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === speed}
            onClick={() => onSpeed(n)}
            className="tabular h-11 min-w-[52px] rounded-full border border-line font-sans text-[14px] font-medium text-ink aria-pressed:border-gold aria-pressed:bg-card aria-pressed:text-gold"
          >
            {sp(n)}
          </button>
        ))}
      </div>
      <ol className="-mx-2 pb-2">
        {CHAPTERS.map((ch, c) => (
          <li key={ch.id}>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onJump(starts[c]);
              }}
              aria-current={c === ci ? 'step' : undefined}
              className="flex min-h-[52px] w-full items-center gap-4 rounded-m px-2 py-2 text-left transition-colors active:bg-card aria-[current]:bg-card"
            >
              <span className="w-9 shrink-0 text-center font-caps text-[13px] font-bold tracking-[.08em] text-gold">{ch.num}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-[17px] font-semibold leading-tight text-ink">{ch.title}</span>
                <span className="block font-sans text-[13px] text-muted">{ch.dates}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </ResponsiveDialog>
  );
}
