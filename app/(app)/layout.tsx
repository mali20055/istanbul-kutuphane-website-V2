import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';

// Herkese açık (K-26): katalog, kitap, Kâtip ve raf planı parolasız okunur.
// Yönetim sayfaları /panel altında, AuthGate arkasında (app/(app)/panel/layout.tsx).
// Kabuk ve sayfa başlıkları sunucuda çizilir (H16): ilk ekran JavaScript inmeden görünür. Veri, oturum ve
// tarayıcı ayarları istemcide gelir; tarayıcıya özgü parçaları bileşenler kendisi erteler (useHydrated,
// ClientOnly). İlk yüklemenin açılış töreni boyamadan önce karar verir (lib/motion/intro.ts).
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
