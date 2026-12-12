import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './LoginForm';
import { Ebru } from '@/components/gate/Ebru';
import { SkylineGrand } from '@/components/ornament/SkylineGrand';

export const metadata: Metadata = { title: 'Yönetim girişi · İstanbul Kitaplığı' };

export default function GirisPage() {
  return (
    <main className="gate safe-top relative grid min-h-dvh place-items-center overflow-hidden bg-bg px-5 py-10 text-ink">
      <Ebru className="absolute inset-0 h-full w-full" />
      <div className="gate-vignette" aria-hidden />
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
      <SkylineGrand className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-24 w-full max-w-5xl text-gold/25 md:h-36" />
    </main>
  );
}
