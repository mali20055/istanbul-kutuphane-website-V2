'use client';
// (app) rota grubunu korur: oturum bilinene kadar yükleme ekranı, oturum yoksa /giris.
// Gerçek koruma Firestore kurallarındadır (FIREBASE.md §4); bu bileşen sadece arayüz yönlendirmesi yapar.
import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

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
      <div className="grid min-h-dvh place-items-center bg-[#140D08]" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4 text-[#C9B79C]">
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#C59B27]/30 border-t-[#C59B27] motion-reduce:animate-none" />
          <span className="font-serif text-sm">Kitaplık açılıyor…</span>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
