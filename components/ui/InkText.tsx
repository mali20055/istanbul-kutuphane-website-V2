'use client';
// Harf harf mürekkep belirmesi (SplitText karşılığı, ek kütüphane yok). Ekran okuyucu tüm metni okur.
import type { CSSProperties } from 'react';

export function InkText({ text, play, baseDelay = 0, className = '' }: { text: string; play: boolean; baseDelay?: number; className?: string }) {
  if (!play) return <span className={className}>{text}</span>;
  let i = 0;
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((word, w) =>
          /^\s+$/.test(word) ? (
            ' '
          ) : (
            <span key={w} className="ink-letters inline-block whitespace-nowrap">
              {[...word].map((ch) => (
                <span key={i} style={{ '--i': i++, '--base': `${baseDelay}ms` } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
