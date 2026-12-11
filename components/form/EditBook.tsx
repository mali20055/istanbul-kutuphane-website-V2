'use client';
import { useBook, useSyncStatus } from '@/lib/books/store';
import { BookForm } from './BookForm';
import { EmptyState } from '@/components/ui/EmptyState';
import { ButtonLink } from '@/components/ui/Button';

export function EditBook({ id }: { id: string }) {
  const book = useBook(id);
  const status = useSyncStatus();
  if (book) return <BookForm key={book.id} book={book} />;
  if (status.phase !== 'ready')
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10" aria-hidden>
        <div className="skeleton h-12 w-2/3 rounded-xs" />
      </div>
    );
  return (
    <EmptyState title="Bu kitap bulunamadı." action={<ButtonLink href="/katalog">Raflara dön</ButtonLink>}>
      Çöp kutusuna taşınmış ya da silinmiş olabilir.
    </EmptyState>
  );
}
