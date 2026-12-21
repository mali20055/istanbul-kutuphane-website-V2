import type { Metadata } from 'next';
import { HaritaYukle } from '@/components/tarih3d/HaritaYukle';

export const metadata: Metadata = { title: 'Katmanlı harita: kıyı, yerler, eski haritalar (deneme)' };

export default function HaritaPage() {
  return <HaritaYukle />;
}
