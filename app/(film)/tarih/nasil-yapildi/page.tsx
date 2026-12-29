import type { Metadata } from 'next';
import { SahneKaynaklari } from '@/components/tarih/SahneKaynaklari';

export const metadata: Metadata = {
  title: 'Bu sahneler nasıl yapıldı',
  description: 'Şehrin Hikâyesi’ndeki canlı sahnelerin yöntemi, kanıt düzeyi, kaynakları ve model atıfları.',
};

export default function NasilYapildiPage() {
  return <SahneKaynaklari />;
}
