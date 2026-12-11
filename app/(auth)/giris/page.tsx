import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './LoginForm';
import { Skyline } from '@/components/ornament/Skyline';

export const metadata: Metadata = { title: 'Giriş · İstanbul Kitaplığı' };

export default function GirisPage() {
  return (
    <main className="safe-top relative grid min-h-dvh place-items-center overflow-hidden bg-bg px-5 py-10 text-ink">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
      <Skyline className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-24 w-full max-w-3xl text-gold/20" />
    </main>
  );
}
