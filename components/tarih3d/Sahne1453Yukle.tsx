'use client';
// Sahne yalnız istemcide: cihaz tahmini ve adres parametreleri ilk çizimde okunur.
import dynamic from 'next/dynamic';

export const Sahne1453Yukle = dynamic(() => import('./Sahne1453').then((m) => m.Sahne1453), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-140px)] bg-[#0e0a07] lg:mx-4 lg:h-[calc(100dvh-128px)] lg:rounded-l" aria-hidden />,
});
