import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';
import { LostPage } from '@/components/shell/LostPage';

export const metadata: Metadata = { title: 'Sayfa bulunamadı' };

export default function NotFound() {
  return (
    <main className="relative bg-bg text-ink">
      <LostPage
        full
        mark="404"
        title="Bu sokak haritada yok."
        actions={
          <>
            <ButtonLink href="/">Ana sayfaya dön</ButtonLink>
            <ButtonLink href="/katalog" variant="secondary">
              Envanterde ara
            </ButtonLink>
          </>
        }
      >
        Aradığın sayfa taşınmış ya da hiç olmamış olabilir. Kitaplıktaki her cilt Envanter’de, künyesiyle duruyor.
      </LostPage>
    </main>
  );
}
