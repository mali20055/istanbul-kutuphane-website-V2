import type { Metadata } from 'next';
import { Sahaf } from '@/components/sahaf/Sahaf';
import { ClientOnly } from '@/components/shell/ClientOnly';

export const metadata: Metadata = { title: 'Sahaf modu' };

// Kamera, ses tercihi ve bu oturumdaki okutmalar tarayıcıda: araç ekranı yalnız istemcide çizilir (H16).
// Kabuk (üst çubuk, sekmeler) sunucudan gelir.
export default function SahafPage() {
  return (
    <ClientOnly fallback={<div className="mx-auto h-[60svh] max-w-[1100px] px-4 pt-6 md:px-6" aria-hidden><div className="skeleton h-full rounded-l" /></div>}>
      <Sahaf />
    </ClientOnly>
  );
}
