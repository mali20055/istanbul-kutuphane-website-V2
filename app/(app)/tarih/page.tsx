import type { Metadata } from 'next';
import { Film } from '@/components/tarih/Film';

export const metadata: Metadata = {
  title: 'Şehrin Hikâyesi',
  description: 'İstanbul’un tarihi, on yedi bölümlük bir belgesel gibi: Lygos’tan İstanbul’a.',
};

export default function TarihPage() {
  return <Film />;
}
