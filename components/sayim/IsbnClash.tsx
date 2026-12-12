'use client';
// Seçilen kitapta okutulandan farklı bir ISBN kayıtlıysa: değiştir / eskisi kalsın / vazgeç.
import { Check } from 'lucide-react';
import type { Book } from '@/lib/books/schema';
import { formatIsbn } from '@/lib/isbn';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

export function IsbnClash({
  clash,
  onReplace,
  onKeep,
  onCancel,
}: {
  clash: { book: Book; isbn: string } | null;
  onReplace: () => void;
  onKeep: () => void;
  onCancel: () => void;
}) {
  return (
    <ResponsiveDialog
      open={!!clash}
      onOpenChange={(o) => !o && onCancel()}
      alert
      title="Bu kitapta başka bir ISBN kayıtlı"
      description={
        clash && (
          <>
            Kayıtlı: <span className="tabular-nums">{formatIsbn(clash.book.isbn)}</span> · Okutulan:{' '}
            <span className="tabular-nums">{formatIsbn(clash.isbn)}</span>. Çok ciltli kitaplarda her cildin ISBN’i farklı olabilir.
          </>
        )
      }
      footer={
        <div className="flex w-full flex-col gap-2">
          <Button onClick={onReplace} icon={<Check className="h-4 w-4" aria-hidden />}>
            Yeni ISBN’i yaz ve rafa koy
          </Button>
          <Button variant="secondary" onClick={onKeep}>
            Eski ISBN kalsın, yalnız rafa koy
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Vazgeç
          </Button>
        </div>
      }
    >
      {null}
    </ResponsiveDialog>
  );
}
