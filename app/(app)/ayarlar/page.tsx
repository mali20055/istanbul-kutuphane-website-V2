import type { Metadata } from 'next';
import { Settings } from '@/components/settings/Settings';

export const metadata: Metadata = { title: 'Ayarlar' };

export default function AyarlarPage() {
  return <Settings />;
}
