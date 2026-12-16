import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DataQuality } from '@/components/quality/DataQuality';

export const metadata: Metadata = { title: 'Veri bakımı' };

export default function VeriPage() {
  return (
    <Suspense fallback={null}>
      <DataQuality />
    </Suspense>
  );
}
