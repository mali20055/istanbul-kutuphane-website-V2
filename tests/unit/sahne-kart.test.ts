import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dusur, kartTavani, sahneSeviyesi } from '@/components/tarih/sahne/durum';

describe('ekran kartına göre sahne düzeyi', () => {
  const kutu = new Map<string, string>();
  beforeEach(() => {
    kutu.clear();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kutu.get(k) ?? null, setItem: (k: string, v: string) => void kutu.set(k, v) });
  });
  it.each([
    ['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'dengeli'],
    ['ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'dengeli'],
    ['ANGLE (Intel, Intel(R) HD Graphics 520 (0x00001916) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'hafif'],
    ['ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'dengeli'],
    ['ANGLE (AMD, AMD Radeon RX 6700 XT (0x000073DF) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'yuksek'],
    ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'yuksek'],
    ['ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'hafif'],
    ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 'yuksek'],
  ])('%s', (ad, d) => expect(kartTavani(ad)).toBe(d));
  it('çizim düşünce bir alt düzeye iner ve sonraki açılışta hatırlar', () => {
    expect(sahneSeviyesi('yuksek', false)).toBe('yuksek');
    expect(dusur('yuksek')).toBe('dengeli');
    expect(sahneSeviyesi('yuksek', false)).toBe('dengeli');
    expect(dusur('dengeli')).toBe('hafif');
    expect(sahneSeviyesi('yuksek', true)).toBe('hafif');
    expect(dusur('hafif')).toBeNull();
  });
});
