import type { Metadata } from 'next';
import { Suspense } from 'react';
import { IsbnEntryPage } from '@/components/isbn/IsbnEntryPage';
import { ClientOnly } from '@/components/shell/ClientOnly';

export const metadata: Metadata = { title: 'ISBN ve raf girişi' };

// ISBN ve raf girişi (K-56, K-57, K-58). Kamera, ses tercihi ve okutma listesi tarayıcıda: araç ekranı yalnız
// istemcide çizilir (Sahaf modu gibi, H16). Kabuk sunucudan gelir.
export default function IsbnPage() {
  const fallback = (
    <div className="mx-auto h-[60svh] max-w-[1100px] px-4 pt-6 md:px-6" aria-hidden>
      <div className="skeleton h-full rounded-l" />
    </div>
  );
  return (
    <ClientOnly fallback={fallback}>
      <Suspense fallback={fallback}>
        <IsbnEntryPage />
      </Suspense>
    </ClientOnly>
  );
}
