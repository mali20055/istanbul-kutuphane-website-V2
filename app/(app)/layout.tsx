import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { ClientOnly } from '@/components/shell/ClientOnly';

// Herkese açık (K-26): katalog, kitap, Kâtip ve raf planı parolasız okunur.
// Yönetim sayfaları /panel altında, AuthGate arkasında (app/(app)/panel/layout.tsx).
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ClientOnly>
      <AppShell>{children}</AppShell>
    </ClientOnly>
  );
}
