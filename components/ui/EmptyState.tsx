// Boş durum (DESIGN.md §8.9): tek çizgi glif, display-m başlık, bir cümle, bir eylem.
import type { ReactNode } from 'react';
import { Semse } from '@/components/ornament/Semse';

/** `page`: boş durum sayfanın tek içeriğiyse (bulunamadı, kayıp sayfa) başlık h1 olur; yoksa h2. */
export function EmptyState({ title, children, action, glyph, page = false }: { title: string; children?: ReactNode; action?: ReactNode; glyph?: ReactNode; page?: boolean }) {
  const H = page ? 'h1' : 'h2';
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
      {/* Glif, sayfa başlığındaki kaş gibi iki ince varak çizgisi arasında */}
      <div className="mb-5 flex items-center gap-4 text-gold/80" aria-hidden>
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/50 sm:w-14" />
        {glyph ?? <Semse className="h-12 w-12" strokeWidth={1} />}
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/50 sm:w-14" />
      </div>
      <H className="t-display-m text-ink">{title}</H>
      {children ? <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{children}</div> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
