'use client';
// Yönetim panelini (/panel) korur: oturum bilinene kadar yükleme ekranı, oturum yoksa /giris.
// Gerçek koruma Firestore kurallarındadır (FIREBASE.md §4); bu bileşen sadece arayüz yönlendirmesi yapar.
import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { Semse } from '@/components/ornament/Semse';

export function AuthGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (auth.status === 'signed-out') {
      const next = pathname && pathname !== '/' ? `?sonra=${encodeURIComponent(pathname)}` : '';
      router.replace(`/giris${next}`);
    }
  }, [auth.status, pathname, router]);

  if (auth.status !== 'signed-in') {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4 text-ink-2">
          <Semse className="h-10 w-10 animate-spin text-gold [animation-duration:2.4s] motion-reduce:animate-none" />
          <span className="font-serif text-[15px]">Panel açılıyor…</span>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
