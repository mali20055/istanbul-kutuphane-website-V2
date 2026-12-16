import type { Metadata } from 'next';
import { Sahaf } from '@/components/sahaf/Sahaf';

export const metadata: Metadata = { title: 'Sahaf modu' };

export default function SahafPage() {
  return <Sahaf />;
}
