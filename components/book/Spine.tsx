'use client';
// Raf görünümü sırtı (DESIGN.md §8.3): genişlik sayfadan, yükseklik ebattan, renk kapaktan/kimlikten.
import type { Book } from '@/lib/books/schema';
import { useDisplay } from './Text';
import { cn } from '@/lib/utils';

const HEIGHT = { cep: 138, orta: 162, buyuk: 182, album: 198 } as const;
const PALETTE = ['#5b1f1a', '#1f3a5b', '#2f4a2a', '#4a2f1d', '#3d2250', '#18454a', '#6b4a12', '#3a3a3a', '#702a2a', '#24354f'];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function spineWidth(b: Book) {
  return b.pages ? Math.round(Math.min(44, Math.max(14, 12 + b.pages / 22))) : 24;
}

export function spineHeight(b: Book) {
  return b.sizeClass ? HEIGHT[b.sizeClass] : 160;
}

export function Spine({ book, active, onSelect }: { book: Book; active: boolean; onSelect: () => void }) {
  const d = useDisplay();
  const w = spineWidth(book);
  const bg = book.coverColor ?? PALETTE[hash(book.id) % PALETTE.length];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={d.title(book.title)}
      title={d.title(book.title)}
      className={cn(
        'relative shrink-0 overflow-hidden rounded-t-[3px] transition-transform duration-300 ease-[var(--ease-quill)]',
        active ? '-translate-y-4' : 'hover:-translate-y-1.5',
      )}
      style={{
        width: w,
        height: spineHeight(book),
        background: `linear-gradient(90deg, rgb(0 0 0 / .35), transparent 22%, rgb(255 255 255 / .08) 50%, transparent 78%, rgb(0 0 0 / .3)), ${bg}`,
        boxShadow: active ? '0 0 0 2px var(--gold)' : 'inset 0 0 0 1px rgb(0 0 0 / .25)',
      }}
    >
      <span aria-hidden className="absolute inset-x-0 top-2 h-px bg-[#d9ae48]/60" />
      <span aria-hidden className="absolute inset-x-0 bottom-2 h-px bg-[#d9ae48]/60" />
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-4 top-4 overflow-hidden text-ellipsis whitespace-nowrap font-caps text-[10px] font-semibold leading-none tracking-[.06em] text-[#e9cf86] [writing-mode:vertical-rl] [text-orientation:mixed]"
        style={{ fontSize: w < 20 ? 9 : 10.5 }}
      >
        {d.title(book.title)}
      </span>
    </button>
  );
}
