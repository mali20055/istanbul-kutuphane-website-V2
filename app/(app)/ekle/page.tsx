import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BookForm } from '@/components/form/BookForm';

export const metadata: Metadata = { title: 'Kitap ekle' };

export default function EklePage() {
  return (
    <Suspense fallback={null}>
      <BookForm />
    </Suspense>
  );
}
