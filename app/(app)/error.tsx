'use client';
// Uygulama içi hata sınırı (K-36): üst çubuk ve sekmeler yerinde kalır, yalnız sayfa alanı değişir.
import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { LostPage } from '@/components/shell/LostPage';

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && 'digest' in error ? String((error as Error & { digest?: string }).digest ?? '') : '';
  return (
    <LostPage
      mark="Bir aksilik"
      title="Sayfa açılırken mürekkep döküldü."
      actions={
        <>
          <Button onClick={() => retry()} icon={<RotateCcw className="h-4.5 w-4.5" aria-hidden />}>
            Yeniden dene
          </Button>
          <ButtonLink href="/" variant="secondary">
            Ana sayfa
          </ButtonLink>
        </>
      }
    >
      <p>Bir şey ters gitti. Yeniden denemek çoğu zaman yeter; olmazsa ana sayfadan devam et. Kitap kayıtları bundan etkilenmez.</p>
      {digest ? <p className="mt-3 font-sans text-[13px] text-muted">Hata kimliği: {digest}</p> : null}
    </LostPage>
  );
}
