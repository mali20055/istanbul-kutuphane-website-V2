import type { Metadata } from 'next';
import { SehirSecimi } from '@/components/gezi/SehirSecimi';

export const metadata: Metadata = {
  title: 'Serbest gezinme',
  description: 'Tarihî Yarımada’da dört dönemin sokaklarında yürü, havadan bak veya bugünün İstanbul’unu makette incele.',
};

export default function GezPage() {
  return <SehirSecimi />;
}
