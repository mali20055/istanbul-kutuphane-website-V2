import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Catalog } from '@/components/catalog/Catalog';

export const metadata: Metadata = { title: 'Envanter' };

export default function KatalogPage() {
  return (
    <Suspense fallback={null}>
      <Catalog />
    </Suspense>
  );
}
