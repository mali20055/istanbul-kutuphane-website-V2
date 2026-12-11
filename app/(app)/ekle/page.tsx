import type { Metadata } from 'next';
import { BookForm } from '@/components/form/BookForm';

export const metadata: Metadata = { title: 'Kitap ekle' };

export default function EklePage() {
  return <BookForm />;
}
