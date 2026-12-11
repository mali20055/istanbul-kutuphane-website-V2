import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Giriş · İstanbul Kitaplığı' };

export default function GirisPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center bg-[#140D08] px-5 py-10 text-[#EFE3CF]">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
