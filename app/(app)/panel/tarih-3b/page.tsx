import type { Metadata } from 'next';
import { Sahne1453Yukle } from '@/components/tarih3d/Sahne1453Yukle';

export const metadata: Metadata = { title: 'Şehrin maketi: 1453 (deneme)' };

export default function Tarih3BPage() {
  return <Sahne1453Yukle />;
}
