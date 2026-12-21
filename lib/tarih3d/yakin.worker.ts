// Yakın plan kütlesini ana iş parçacığını bekletmeden kurar (Faz 18, lib/tarih3d/yakinPlan.ts). Sahne boyunca tek
// işçi açık kalır; her istek numarasıyla döner.
import { yakinUret, type YakinIstek } from './yakinPlan';
import type { GeoArrays } from './zamanUret';

type Msg = { no: number; ok: true; geo: GeoArrays | null } | { no: number; ok: false; error: string };

self.onmessage = (e: MessageEvent<YakinIstek & { no: number }>) => {
  const { no } = e.data;
  try {
    const geo = yakinUret(e.data);
    const aktar: ArrayBuffer[] = geo ? [geo.position.buffer, geo.normal.buffer, geo.color.buffer, ...(geo.index ? [geo.index.buffer] : [])].map((b) => b as ArrayBuffer) : [];
    (self as unknown as Worker).postMessage({ no, ok: true, geo } satisfies Msg, aktar);
  } catch (err) {
    (self as unknown as Worker).postMessage({ no, ok: false, error: String(err) } satisfies Msg);
  }
};
