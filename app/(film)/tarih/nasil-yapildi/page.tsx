import type { Metadata } from 'next';
import { NasilYapildi } from '@/components/tarih3d/NasilYapildi';

export const metadata: Metadata = {
  title: 'Bu sahne nasıl yapıldı',
  description: 'Şehrin Hikâyesi’ndeki üç boyutlu maketin yöntemi: veriler, beş kanıt düzeyi, tartışmalı yerler ve bütün kaynaklar.',
};

export default function NasilYapildiPage() {
  return <NasilYapildi />;
}
