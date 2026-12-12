import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthGate } from '@/lib/auth/AuthGate';

export const metadata: Metadata = { title: 'Yönetim paneli' };

// Yönetim (K-26): kitap ekleme/düzenleme, raf sayımı, çöp kutusu, parola. Oturum yoksa /giris.
// Gerçek koruma Firestore kurallarındadır; bu yalnız arayüz yönlendirmesidir.
export default function PanelLayout({ children }: { children: ReactNode }) {
  return <AuthGate>{children}</AuthGate>;
}
