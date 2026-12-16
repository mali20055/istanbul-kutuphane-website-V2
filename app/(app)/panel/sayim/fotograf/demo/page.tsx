import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PhotoCountDemo } from '@/components/sayim/PhotoCountDemo';

export const metadata: Metadata = { title: 'Fotoğrafla sayım: deneme' };

// K-53: evdeki kitaplarla deneme. Kütüphaneye hiçbir şey yazılmaz.
export default function FotografDemoPage() {
  return (
    <Suspense fallback={null}>
      <PhotoCountDemo />
    </Suspense>
  );
}
