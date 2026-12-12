import type { Metadata } from 'next';
import { Etiketler } from '@/components/sayim/Etiketler';

export const metadata: Metadata = { title: 'Raf etiketleri' };

export default function EtiketlerPage() {
  return <Etiketler />;
}
