import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Statistics } from '@/components/stats/Statistics';

export const metadata: Metadata = { title: 'İstatistik' };

export default function IstatistikPage() {
  return (
    <Suspense fallback={null}>
      <Statistics />
    </Suspense>
  );
}
