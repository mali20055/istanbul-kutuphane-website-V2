'use client';
// Katmanlı harita yalnız istemcide: adres parametreleri ilk çizimde okunur, tuval ve veriler yalnız bu sayfada iner.
import dynamic from 'next/dynamic';

export const HaritaYukle = dynamic(() => import('./Harita2B').then((m) => m.Harita2B), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-140px)] bg-[#0e0a07] lg:mx-4 lg:h-[calc(100dvh-128px)] lg:rounded-l" aria-hidden />,
});
