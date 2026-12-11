'use client';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Chip({
  selected,
  count,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; count?: number; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 rounded-s border px-3 py-1 font-sans text-sm transition-colors disabled:opacity-40',
        selected ? 'border-gold bg-gold/15 text-ink' : 'border-line-strong text-ink-2 hover:border-gold/70 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
      {count != null ? <span className="tabular text-xs text-muted">{count}</span> : null}
    </button>
  );
}

export function RemovableChip({ children, onRemove, label }: { children: ReactNode; onRemove: () => void; label: string }) {
  return (
    <span className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-s border border-gold/60 bg-gold/10 pl-3 font-sans text-sm text-ink">
      {children}
      <button type="button" onClick={onRemove} aria-label={`${label} filtresini kaldır`} className="grid h-9 w-9 place-items-center rounded-s text-ink-2 hover:text-ink">
        <X className="h-4 w-4" aria-hidden />
      </button>
    </span>
  );
}
