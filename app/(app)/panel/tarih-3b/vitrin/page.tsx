import type { Metadata } from 'next';
import { VitrinYukle } from '@/components/tarih3d/VitrinYukle';

export const metadata: Metadata = { title: 'Yapı vitrini: simge yapıların hâlleri (deneme)' };

export default function VitrinPage() {
  return <VitrinYukle />;
}
