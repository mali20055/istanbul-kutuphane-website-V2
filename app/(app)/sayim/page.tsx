import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Sayim } from '@/components/sayim/Sayim';

export const metadata: Metadata = { title: 'Raf sayımı' };

export default function SayimPage() {
  return (
    <Suspense fallback={null}>
      <Sayim />
    </Suspense>
  );
}
