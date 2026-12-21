import type { Metadata } from 'next';
import { ZamanYukle } from '@/components/tarih3d/ZamanYukle';

export const metadata: Metadata = { title: 'Şehrin zamanı: MÖ 700’den bugüne (deneme)' };

export default function ZamanPage() {
  return <ZamanYukle />;
}
