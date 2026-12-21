// Zaman şehrini ana iş parçacığını bekletmeden üretir (lib/tarih3d/zamanUret.ts).
import { aktarilacaklar, zamanUret, type ZamanCikti, type ZamanGirdi } from './zamanUret';

type Msg = { ok: true; out: ZamanCikti } | { ok: false; error: string };

self.onmessage = (e: MessageEvent<ZamanGirdi>) => {
  try {
    const out = zamanUret(e.data);
    (self as unknown as Worker).postMessage({ ok: true, out } satisfies Msg, aktarilacaklar(out));
  } catch (err) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(err) } satisfies Msg);
  }
};
