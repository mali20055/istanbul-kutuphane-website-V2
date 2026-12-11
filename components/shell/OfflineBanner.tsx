'use client';
// Çevrimdışı şeridi (PRODUCT.md §6).
import { CloudOff } from 'lucide-react';
import { useOnline } from '@/lib/hooks/useOnline';

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 border-b border-amber/40 bg-amber/10 px-4 py-1.5 text-center t-ui-s text-ink">
      <CloudOff className="h-4 w-4 shrink-0 text-amber" aria-hidden />
      Çevrimdışısın. Son senkronize katalog gösteriliyor.
    </div>
  );
}
