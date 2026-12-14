'use client';
// İletişim kutusu (DESIGN.md §8.7): masaüstünde Radix Dialog, mobilde vaul alt sayfası.
import * as RD from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useIsDesktop } from '@/lib/hooks/useMediaQuery';
import { Kosebent } from '@/components/ornament/Kosebent';
import { cn } from '@/lib/utils';

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Masaüstü genişliği */
  width?: string;
  /** Mobil alt sayfa yüksekliği tam (ör. filtreler) */
  tall?: boolean;
  /** Mobilde de ortada kutu (alt sayfa değil) */
  forceDialog?: boolean;
  /** Onay isteyen (yıkıcı olabilecek) kutu: ekran okuyucuya role="alertdialog" */
  alert?: boolean;
};

export function ResponsiveDialog({ open, onOpenChange, title, description, children, footer, width = 'max-w-md', tall, forceDialog, alert }: Props) {
  const role = alert ? 'alertdialog' : undefined;
  const desktop = useIsDesktop();
  if (desktop || forceDialog) {
    return (
      <RD.Root open={open} onOpenChange={onOpenChange}>
        <RD.Portal>
          <RD.Overlay className="anim-fade fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[4px]" />
          <RD.Content
            {...(role && { role })}
            className={cn(
              'anim-rise fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-l border border-line-strong bg-raised shadow-lift',
              width,
            )}
          >
            <Kosebent position="tl" className="absolute left-1.5 top-1.5" />
            <Kosebent position="tr" className="absolute right-1.5 top-1.5" />
            <div className="flex items-start gap-3 px-6 pb-2 pt-6">
              <div className="min-w-0 flex-1">
                <RD.Title className="t-title text-ink">{title}</RD.Title>
                {description ? <RD.Description className="mt-1 text-[15px] text-ink-2">{description}</RD.Description> : <RD.Description className="sr-only">{title}</RD.Description>}
              </div>
              <RD.Close aria-label="Kapat" className="-mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-m text-ink-2 hover:bg-card">
                <X className="h-5 w-5" aria-hidden />
              </RD.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-3">{children}</div>
            {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</div> : null}
          </RD.Content>
        </RD.Portal>
      </RD.Root>
    );
  }
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)]" />
        <Drawer.Content
          {...(role && { role })}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-l border-t border-line-strong bg-raised outline-none',
            tall ? 'h-[90dvh]' : 'max-h-[90dvh]',
          )}
        >
          <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line-strong" aria-hidden />
          <div className="px-5 pb-1 pt-3">
            <Drawer.Title className="t-title text-ink">{title}</Drawer.Title>
            {description ? <Drawer.Description className="mt-1 text-[15px] text-ink-2">{description}</Drawer.Description> : <Drawer.Description className="sr-only">{title}</Drawer.Description>}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">{children}</div>
          {footer ? <div className="safe-bottom flex flex-wrap justify-end gap-2 border-t border-line px-5 pb-3 pt-3 [&>*]:flex-1">{footer}</div> : <div className="safe-bottom h-3" />}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** Onay kutusu: "Çöp kutusuna taşınsın mı?" gibi. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  danger,
  busy,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  onConfirm: () => void | Promise<unknown>;
  danger?: boolean;
  busy?: boolean;
}) {
  // Çift tıklama kilidi: onay işlemi sürerken düğme ikinci kez çalışmaz.
  const [pending, setPending] = useState(false);
  const confirm = async () => {
    if (pending || busy) return;
    setPending(true);
    try {
      await onConfirm();
    } finally {
      setPending(false);
    }
  };
  return (
    <ResponsiveDialog
      alert
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <button type="button" onClick={() => onOpenChange(false)} className="h-11 rounded-m px-4 font-sans font-medium text-ink-2 hover:bg-card">
            Vazgeç
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={busy || pending}
            aria-busy={busy || pending}
            className={cn(
              'h-11 rounded-m px-4 font-sans font-bold disabled:opacity-50',
              danger ? 'bg-coral text-[#1a0a06]' : 'bg-gold text-on-gold',
            )}
          >
            {confirmLabel}
          </button>
        </>
      }
    />
  );
}
