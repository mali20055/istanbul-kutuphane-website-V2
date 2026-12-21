'use client';
// Zaman şehri yalnız istemcide: adres parametreleri ilk çizimde okunur, three yalnız bu sayfada iner.
import dynamic from 'next/dynamic';

export const ZamanYukle = dynamic(() => import('./Zaman').then((m) => m.Zaman), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-140px)] bg-[#0e0a07] lg:mx-4 lg:h-[calc(100dvh-128px)] lg:rounded-l" aria-hidden />,
});
