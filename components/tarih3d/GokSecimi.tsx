'use client';
// Gök seçimi (Faz 10, K-71): maket odası ya da o yılın 1 Haziran'ında şafak, öğle, akşam, gece. Seçilen anın göğü
// hesaplanır (gok.ts) ve motora yazılır; altında “hesap” etiketli kısa yazı, açılınca hesap kaydı.
import { useEffect, useMemo, type RefObject } from 'react';
import { GOK_KIPLERI, GOK_YONTEM, gokAn, type GokAn, type GokKip } from '@/lib/tarih3d/gokIsik';
import type { Motor } from './motor';

/** Yılın (tam sayıya yuvarlanır) seçilen kipteki göğünü motora yazar; maket kipinde odaya döner. */
export function useGok(motor: RefObject<Motor | null>, hazir: boolean, yil: number, kip: GokKip): GokAn | null {
  const y = Math.round(yil);
  const an = useMemo(() => (kip === 'maket' ? null : gokAn(y, kip)), [y, kip]);
  useEffect(() => {
    if (!hazir) return;
    motor.current?.setGok(an?.ayar ?? null);
  }, [motor, hazir, an]);
  return an;
}

type Props = {
  kip: GokKip;
  onKip: (k: GokKip) => void;
  an: GokAn | null;
  disabled?: boolean;
};

export function GokSecimi({ kip, onKip, an, disabled }: Props) {
  return (
    <div className="t3-gok">
      <div className="t3-gok-kip" role="group" aria-label="Gök: günün saati">
        {GOK_KIPLERI.map((k) => (
          <button key={k.id} type="button" aria-pressed={kip === k.id} disabled={disabled} onClick={() => onKip(k.id)}>
            {k.ad}
          </button>
        ))}
      </div>
      {an ? (
        <details className="t3-gok-hesap">
          <summary>
            <span className="t3-gok-etiket">hesap</span>
            {an.kisa}
          </summary>
          <ul>
            {an.satirlar.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p>{GOK_YONTEM}</p>
        </details>
      ) : null}
    </div>
  );
}
