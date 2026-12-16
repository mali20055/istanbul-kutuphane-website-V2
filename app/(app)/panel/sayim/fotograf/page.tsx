import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PhotoCountPage } from '@/components/sayim/PhotoCountPage';

export const metadata: Metadata = { title: 'Fotoğrafla raf sayımı' };

export default function FotografPage() {
  return (
    <Suspense fallback={null}>
      <PhotoCountPage />
    </Suspense>
  );
}
