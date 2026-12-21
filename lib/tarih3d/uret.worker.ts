// 1453 şehrini ana iş parçacığını bekletmeden üretir (lib/tarih3d/uret.ts).
import { uret, type UretInput, type UretOutput } from './uret';

type Msg = { ok: true; out: UretOutput } | { ok: false; error: string };

self.onmessage = (e: MessageEvent<UretInput>) => {
  try {
    const out = uret(e.data);
    const tr: Transferable[] = [...out.evler.map((e) => e.dizi.buffer), out.cypress.buffer, out.trees.buffer, out.tents.buffer];
    for (const m of [out.solid, out.ghost]) tr.push(m.position.buffer, m.normal.buffer, m.color.buffer, m.oid.buffer);
    (self as unknown as Worker).postMessage({ ok: true, out } satisfies Msg, tr);
  } catch (err) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(err) } satisfies Msg);
  }
};
