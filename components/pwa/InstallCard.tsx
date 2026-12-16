'use client';
// "Uygulamayı telefona kur" kartı (PWA.md §6). Kurulu çalışırken hiç görünmez.
import { useState } from 'react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { platform, useInstall } from '@/lib/pwa';
import { useHydrated } from '@/lib/hooks/useHydrated';
import { updateSettings, useSettings } from '@/lib/settings';
import { Button } from '@/components/ui/Button';
import { ResponsiveDialog } from '@/components/ui/Dialog';
import { Semse } from '@/components/ornament/Semse';

export function InstallCard({ always = false }: { always?: boolean }) {
  const { state, prompt } = useInstall();
  const s = useSettings();
  const [guide, setGuide] = useState(false);
  const [now] = useState(() => Date.now());
  // Cihaz (iOS, Android, masaüstü) ve kurulum durumu yalnız tarayıcıda bilinir: sunucu çizimi boş (H16)
  const hydrated = useHydrated();
  if (!hydrated) return null;
  if (state === 'installed') return always ? <p className="text-[15px] text-ink-2">Uygulama bu cihaza kurulu.</p> : null;
  if (!always && s.installDismissedAt && now - s.installDismissedAt < 30 * 864e5) return null;
  const p = platform();
  if (!always && p === 'desktop' && state !== 'promptable') return null;

  return (
    <div className="relative flex items-center gap-4 rounded-l border border-line bg-raised p-4">
      <Semse className="h-10 w-10 shrink-0 text-gold" />
      <div className="min-w-0 flex-1">
        <p className="font-serif text-[17px] font-medium text-ink">Uygulamayı {p === 'desktop' ? 'bilgisayara' : 'telefona'} kur</p>
        <p className="t-ui-s text-ink-2">Ana ekrandan açılır, sahafta zayıf sinyalde bile katalog elinin altında.</p>
      </div>
      <Button
        size="s"
        className="h-11 shrink-0"
        icon={<Download className="h-4 w-4" aria-hidden />}
        onClick={async () => {
          if (state === 'promptable') await prompt();
          else setGuide(true);
        }}
      >
        Kur
      </Button>
      {!always ? (
        <button type="button" onClick={() => updateSettings({ installDismissedAt: Date.now() })} aria-label="Kartı kapat" className="absolute -right-1 -top-1 grid h-11 w-11 place-items-center rounded-full text-muted hover:text-ink">
          <X className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
      <ResponsiveDialog open={guide} onOpenChange={setGuide} title="Ana ekrana ekle">
        {p === 'ios-safari' || p === 'ios-other' ? (
          <ol className="space-y-4 pb-3 text-[16px] text-ink">
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-bold text-on-gold">1</span>
              <span>
                {p === 'ios-safari' ? 'Alttaki' : 'Tarayıcı menüsündeki'} <Share className="inline h-5 w-5 align-text-bottom text-lapis" aria-label="Paylaş" /> <strong>Paylaş</strong> simgesine dokun.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-bold text-on-gold">2</span>
              <span>
                Listeyi kaydırıp <SquarePlus className="inline h-5 w-5 align-text-bottom" aria-hidden /> <strong>Ana Ekrana Ekle</strong>’yi seç.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-bold text-on-gold">3</span>
              <span>
                Sağ üstte <strong>Ekle</strong>’ye dokun. Kitaplık ana ekranında uygulama gibi açılır.
              </span>
            </li>
          </ol>
        ) : (
          <p className="pb-3 text-[16px] text-ink-2">
            Tarayıcı menüsünden (⋮) <strong className="text-ink">Uygulamayı yükle</strong> ya da <strong className="text-ink">Ana ekrana ekle</strong>’yi seç.
          </p>
        )}
      </ResponsiveDialog>
    </div>
  );
}
