'use client';
// Kanıt katmanının arayüzü (Faz 14, K-75): düğme, lejant (düğmenin hemen yanında: Panto 2021'de uzaktaki pano
// okunmadı) ve sahnedeki nesnelerin listesi (3B'ye erişemeyenlere eşdeğer yol). Zaman sayfası, Gez, 1453 deneme
// sayfası ve belgesel aynı parçaları kullanır.
import { useCallback, useEffect, useState, type Ref, type RefObject } from 'react';
import Link from 'next/link';
import { Layers } from 'lucide-react';
import { EVIDENCE_ORDER } from '@/lib/tarih3d/kanit';
import { KANIT_ADI, KANIT_DESEN, KANIT_RENK, kanitAciklama, renkHex, type KanitListesi } from '@/lib/tarih3d/kanitKatmani';
import type { Motor } from './motor';
import './kanit.css';

/**
 * Katmanın durumu; K kısayolu (yazı alanında değilken). Motor yeniden kurulunca (kalite değişimi) yeniden uygulanır.
 * `kisayol` false ise tuşu çağıran dinler (Gez tuşları pencerede yakalar ve yayılmayı durdurur).
 */
export function useKanit(motor: RefObject<Motor | null>, hazir: boolean, azalt: RefObject<boolean>, kisayol = true) {
  const [acik, setAcik] = useState(false);
  const degis = useCallback(() => setAcik((v) => !v), []);
  useEffect(() => {
    if (hazir) motor.current?.setKanit(acik, !!azalt.current);
  }, [acik, hazir, motor, azalt]);
  useEffect(() => {
    if (!kisayol) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'k' && e.key !== 'K') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!hazir) return;
      e.preventDefault();
      degis();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hazir, degis, kisayol]);
  return { acik, degis, setAcik };
}

export function KanitDugmesi({ acik, onDegis, disabled, sinif = 't3-btn' }: { acik: boolean; onDegis: () => void; disabled?: boolean; sinif?: string }) {
  return (
    <button type="button" className={sinif} aria-pressed={acik} aria-keyshortcuts="K" aria-controls={acik ? 't3-kanit' : undefined} disabled={disabled} onClick={onDegis} title="Ne biliniyor, ne tahmin? Şehri kanıt rengine boya (K)">
      <Layers aria-hidden className="h-4 w-4" />
      <span>Kanıt</span>
    </button>
  );
}

/** Lejantın örnek karesi: düzeyin rengi ve deseni (CSS ile, sahnedeki desenin aynısı). */
export function KanitOrnek({ d }: { d: (typeof EVIDENCE_ORDER)[number] }) {
  return <span className="t3-kanit-ornek" data-desen={KANIT_DESEN[d]} style={{ ['--c' as string]: renkHex(KANIT_RENK[d]) }} aria-hidden />;
}

/**
 * Lejant ve liste. `liste` verilirse düzey başına sayı ve “Sahnedeki nesneler” açılır listesi; `onSec` verilirse
 * satıra basınca nesnenin kaynak kartı açılır.
 */
export function KanitLejanti({
  liste,
  onSec,
  sinif = '',
  ref,
}: {
  liste?: KanitListesi | null;
  onSec?: (id: string) => void;
  sinif?: string;
  /** Motorun etiket engelleri için (etiketler lejantın altına girmesin). */
  ref?: Ref<HTMLElement>;
}) {
  return (
    <section ref={ref} id="t3-kanit" className={`t3-kanit ${sinif}`} aria-label="Kanıt katmanı">
      <p className="t3-kanit-baslik">Ne biliniyor, ne tahmin</p>
      <ul className="t3-kanit-lejant">
        {EVIDENCE_ORDER.map((d) => (
          <li key={d}>
            <KanitOrnek d={d} />
            <span aria-hidden>{KANIT_ADI[d]}</span>
            {liste ? <small aria-hidden>{liste.sayilar[d]}</small> : null}
            <span className="sr-only">
              {kanitAciklama(d)}
              {liste ? ` Bu sahnede ${liste.sayilar[d]} nesne.` : ''}
            </span>
          </li>
        ))}
      </ul>
      {liste && liste.satirlar.length ? (
        <details className="t3-kanit-liste">
          <summary>Sahnedeki nesneler ({liste.satirlar.length})</summary>
          <ol>
            {liste.satirlar.map((s) => (
              <li key={s.id}>
                {onSec ? (
                  <button type="button" onClick={() => onSec(s.id)}>
                    <KanitOrnek d={s.duzey} />
                    <span>
                      {s.ad}
                      <small>
                        {KANIT_ADI[s.duzey]}
                        {s.sinif ? ' · sınıf' : ''}
                        {s.tartismali ? ' · tartışmalı' : ''}
                      </small>
                    </span>
                  </button>
                ) : (
                  <span className="t3-kanit-satir">
                    <KanitOrnek d={s.duzey} />
                    <span>
                      {s.ad}
                      <small>{KANIT_ADI[s.duzey]}</small>
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
      <Link href="/tarih/nasil-yapildi" className="t3-kanit-link">
        Bu sahne nasıl yapıldı?
      </Link>
    </section>
  );
}

/** Belgeselin şeridi: künyenin yanında beş düzey tek satırda (sahne ekran okuyucudan gizli; düğme oynatma çubuğunda). */
export function KanitSeridi() {
  return (
    <ul className="fmk-kanit">
      {EVIDENCE_ORDER.map((d) => (
        <li key={d}>
          <KanitOrnek d={d} />
          {KANIT_ADI[d]}
        </li>
      ))}
    </ul>
  );
}
