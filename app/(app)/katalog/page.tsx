import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Catalog, CatalogFallback, CatalogHead } from '@/components/catalog/Catalog';

export const metadata: Metadata = { title: 'Envanter' };

export default function KatalogPage() {
  return (
    <>
      <CatalogHead />
      <Suspense fallback={<CatalogFallback />}>
        <Catalog />
      </Suspense>
    </>
  );
}
