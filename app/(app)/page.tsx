import type { Metadata } from 'next';
import { TemporaryCatalog } from './TemporaryCatalog';

export const metadata: Metadata = { title: 'İstanbul Kitaplığı' };

export default function HomePage() {
  return <TemporaryCatalog />;
}
