import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';

// Belgesel (/tarih, K-39): sayfa sunucuda çizilir. Öteki sayfalar (app) grubunda yalnız tarayıcıda çiziliyor
// (ClientOnly, K-26); burada ilk ekran JavaScript inmeden görünsün diye kabuk doğrudan çizilir. Tarayıcı
// durumuna bağlı parçaları (Bul, oturum töreni, şeritler) kabuk kendisi yalnız tarayıcıda çizer.
export default function FilmLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
