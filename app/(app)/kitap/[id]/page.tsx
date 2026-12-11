import type { Metadata } from 'next';
import { BookDetail } from '@/components/detail/BookDetail';

export const metadata: Metadata = { title: 'Kitap' };

export default async function KitapPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookDetail id={decodeURIComponent(id)} />;
}
