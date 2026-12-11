'use client';
/* eslint-disable @next/next/no-img-element -- Vercel görsel optimizasyonu bilinçli olarak kullanılmıyor (DATA.md §6, K-12). */
// Kapak: thumbUrl ?? imageUrl, oran önceden ayrılır (yerleşim kayması yok). Yoksa/hatada kapak sanatı.
import { useState } from 'react';
import type { Book } from '@/lib/books/schema';
import { BookCoverArt, COVER_MOTIFS, COVER_THEMES } from '@/components/BookCoverArt';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function Cover({ book, priority = false, className = '' }: { book: Book; priority?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = book.thumbUrl ?? book.imageUrl;
  const showImage = !!src && book.coverStatus !== 'missing' && !failed;
  const h = hash(book.id);

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-s ${className}`}
      style={{ backgroundColor: book.coverColor ?? '#2A1A10' }}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          width={320}
          height={480}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 [&>*]:h-full">
          <BookCoverArt
            title={book.title}
            author={book.author}
            publishYear={book.year}
            theme={COVER_THEMES[h % COVER_THEMES.length]}
            motif={COVER_MOTIFS[(h >>> 8) % COVER_MOTIFS.length]}
            size="sm"
          />
        </div>
      )}
    </div>
  );
}
