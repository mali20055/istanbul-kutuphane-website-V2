'use client';
// Bildirim ("mühür"), DESIGN.md §8.8: alt ortada (mobil) / sağ altta (masaüstü).
import { Toaster as Sonner } from 'sonner';
import { useEffect, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { Semse } from '@/components/ornament/Semse';

export function Toaster() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return (
    <Sonner
      position={desktop ? 'bottom-right' : 'bottom-center'}
      offset={desktop ? 24 : undefined}
      mobileOffset={{ bottom: 'calc(84px + env(safe-area-inset-bottom))' }}
      gap={8}
      icons={{
        success: <Semse className="h-5 w-5 text-turquoise" />,
        error: <CircleAlert className="h-5 w-5 text-coral" aria-hidden />,
        info: <Semse className="h-5 w-5 text-gold" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-3 rounded-m border border-line-strong bg-raised px-4 py-3 font-sans text-[15px] text-ink shadow-lift md:w-[360px]',
          title: 'font-medium',
          description: 't-ui-s text-ink-2',
          actionButton: 'ml-auto min-h-9 shrink-0 rounded-s px-2 font-bold text-gold hover:bg-gold/10',
          cancelButton: 'min-h-9 shrink-0 rounded-s px-2 text-ink-2',
        },
      }}
    />
  );
}
