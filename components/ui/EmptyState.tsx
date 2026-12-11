// Boş durum (DESIGN.md §8.9): tek çizgi glif, display-m başlık, bir cümle, bir eylem.
import type { ReactNode } from 'react';
import { Semse } from '@/components/ornament/Semse';

export function EmptyState({ title, children, action, glyph }: { title: string; children?: ReactNode; action?: ReactNode; glyph?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
      <div className="mb-5 text-gold/80">{glyph ?? <Semse className="h-12 w-12" strokeWidth={1} />}</div>
      <h2 className="t-display-m text-ink">{title}</h2>
      {children ? <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{children}</div> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
