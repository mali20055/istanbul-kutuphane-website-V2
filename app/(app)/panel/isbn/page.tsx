import type { Metadata } from 'next';
import { IsbnEntry } from '@/components/isbn/IsbnEntry';
import { ClientOnly } from '@/components/shell/ClientOnly';

export const metadata: Metadata = { title: 'ISBN girişi' };

// Rafsız ISBN girişi (K-56). Kamera, ses tercihi ve okutma listesi tarayıcıda: araç ekranı yalnız istemcide
// çizilir (Sahaf modu gibi, H16). Kabuk sunucudan gelir.
export default function IsbnPage() {
  return (
    <ClientOnly fallback={<div className="mx-auto h-[60svh] max-w-[1100px] px-4 pt-6 md:px-6" aria-hidden><div className="skeleton h-full rounded-l" /></div>}>
      <IsbnEntry />
    </ClientOnly>
  );
}
