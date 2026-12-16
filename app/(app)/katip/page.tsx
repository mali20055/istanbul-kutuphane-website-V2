import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Katip } from '@/components/katip/Katip';
import { ClientOnly } from '@/components/shell/ClientOnly';

export const metadata: Metadata = { title: 'Kütüphane Kâtibi' };

// Konuşma ve son sorulanlar tarayıcıda saklı; başlık da konuşma varken gizlenir. Sayfa istemcide çizilir,
// kabuk sunucudan gelir (H16).
export default function KatipPage() {
  return (
    <Suspense fallback={null}>
      <ClientOnly fallback={null}>
        <Katip />
      </ClientOnly>
    </Suspense>
  );
}
