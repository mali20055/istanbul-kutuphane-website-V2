import type { Metadata } from 'next';
import { Bekleyenler } from '@/components/sayim/Bekleyenler';

export const metadata: Metadata = { title: 'Eşleşme bekleyenler' };

export default function BekleyenlerPage() {
  return <Bekleyenler />;
}
