'use client';
// Kapı açılışı (MOTION.md İmza 1, doğru parola): ortadaki şemse mühür çeyrek tur döner, iki cilt kapağı
// yanlara açılır ve kitaplık arkadan görünür. Toplam ~1,1 sn, dokununca atlanır. Yalnız girişten hemen
// sonra (sessionStorage bayrağı) ve azaltılmış harekette hiç oynamaz.
import { useEffect, useState } from 'react';
import { Semse } from '@/components/ornament/Semse';
import { useReducedMotion } from '@/lib/motion';

export const GATE_FLAG = 'kapi-acilis';

export function markGateOpening() {
  try {
    sessionStorage.setItem(GATE_FLAG, String(Date.now()));
  } catch {
    /* özel mod: tören yok */
  }
}

function shouldPlay(): boolean {
  try {
    const t = Number(sessionStorage.getItem(GATE_FLAG));
    sessionStorage.removeItem(GATE_FLAG);
    return Number.isFinite(t) && Date.now() - t < 6000;
  } catch {
    return false;
  }
}

export function GateReveal() {
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(() => (typeof window === 'undefined' ? false : shouldPlay()));

  useEffect(() => {
    if (!play) return;
    const t = window.setTimeout(() => setPlay(false), 1500);
    return () => window.clearTimeout(t);
  }, [play]);

  if (!play || reduced) return null;
  return (
    <div className="gate-reveal" aria-hidden onPointerDown={() => setPlay(false)}>
      <div className="gate-door gate-door-l">
        <span className="gate-frame" />
      </div>
      <div className="gate-door gate-door-r">
        <span className="gate-frame" />
      </div>
      <div className="gate-seal">
        <Semse className="h-24 w-24" strokeWidth={0.9} />
      </div>
    </div>
  );
}
