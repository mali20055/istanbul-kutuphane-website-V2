import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Mekan } from '@/components/mekan/Mekan';

export const metadata: Metadata = { title: 'Kütüphane' };

export default function MekanPage() {
  return (
    <Suspense fallback={null}>
      <Mekan />
    </Suspense>
  );
}
