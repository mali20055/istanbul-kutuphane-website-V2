// Bugünkü şehrin kütlelerini ana iş parçacığını bekletmeden üretir (lib/tarih3d/bugun.ts).
import { bugunAktarilacaklar, bugunUret, type BugunCikti, type BugunGirdi } from './bugun';

type Msg = { ok: true; out: BugunCikti } | { ok: false; error: string };

self.onmessage = (e: MessageEvent<BugunGirdi>) => {
  try {
    const out = bugunUret(e.data);
    (self as unknown as Worker).postMessage({ ok: true, out } satisfies Msg, bugunAktarilacaklar(out));
  } catch (err) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(err) } satisfies Msg);
  }
};
