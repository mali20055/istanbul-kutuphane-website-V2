import type { Metadata } from 'next';
import { EditBook } from '@/components/form/EditBook';

export const metadata: Metadata = { title: 'Kitabı düzenle' };

export default async function DuzenlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditBook id={decodeURIComponent(id)} />;
}
