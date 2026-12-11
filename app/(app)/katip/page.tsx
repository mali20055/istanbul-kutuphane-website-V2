import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Katip } from '@/components/katip/Katip';

export const metadata: Metadata = { title: 'Kütüphane Kâtibi' };

export default function KatipPage() {
  return (
    <Suspense fallback={null}>
      <Katip />
    </Suspense>
  );
}
