'use client';
// Kapanışta canlı sahnelerin listesi: belgeselin sırasıyla; seçince o ana gider.
import { memo } from 'react';
import { CHAPTERS } from '@/lib/tarih/film';
import { SAHNELER } from '@/lib/tarih/sahneler';

interface Satir {
  id: string;
  an: string;
  beat: string;
  bolum: string;
}
/** Her sahnenin belgeseldeki ilk anı; seçince girişin durduğu bölüm sonuna gidilir. */
const LISTE: Satir[] = (() => {
  const L: Satir[] = [];
  for (const c of CHAPTERS)
    for (const b of c.beats) {
      const s = b.stage;
      if (s.k === 'sahne' && SAHNELER[s.id] && !L.some((x) => x.id === s.id)) L.push({ id: s.id, an: s.an, beat: `sahneler-${c.id}`, bolum: c.num });
    }
  return L;
})();

export const SahneListesi = memo(function SahneListesi({ onJump }: { onJump: (id: string) => void }) {
  if (!LISTE.length) return null;
  return (
    <section className="sahne-liste mt-10" aria-labelledby="sahne-liste-h">
      <h3 id="sahne-liste-h" className="film-eyebrow">
        {LISTE.length} canlı sahne
      </h3>
      <p className="film-note mt-2">Bir sahneye gidin, oradan içeri girip dolaşın.</p>
      <ul className="mt-4">
        {LISTE.map((s) => {
          const k = SAHNELER[s.id]!;
          return (
            <li key={s.id}>
              <button type="button" onClick={() => onJump(s.beat)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- hazır kare */}
                <img src={`/tarih/sahne/${s.id}/kare-${s.an}-dar.webp`} alt="" loading="lazy" decoding="async" width={96} height={72} />
                <span>
                  {k.ad}
                  <small>
                    {k.tarih} · Bölüm {s.bolum}
                  </small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
});
