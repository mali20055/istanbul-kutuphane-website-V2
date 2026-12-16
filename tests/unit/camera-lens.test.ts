import { describe, expect, it } from 'vitest';
import { coverPoint, defaultLens, nextLens, parseLenses, pickLens } from '@/lib/camera/lens';

const dev = (deviceId: string, label: string, kind = 'videoinput') => ({ deviceId, label, kind });

describe('parseLenses: Android', () => {
  // Samsung: Chrome "arka kamera" deyince çoğu kez 2 ya da 3'ü (ultra geniş/telefoto) veriyor.
  const samsung = [
    dev('f', 'camera2 1, facing front'),
    dev('c', 'camera2 3, facing back'),
    dev('a', 'camera2 0, facing back'),
    dev('b', 'camera2 2, facing back'),
    dev('m', '', 'audioinput'),
  ];

  it('yalnız arka lensler, kimlik sırasıyla; 0 ana lens', () => {
    const l = parseLenses(samsung);
    expect(l.map((x) => x.deviceId)).toEqual(['a', 'b', 'c']);
    expect(l.map((x) => x.name)).toEqual(['Ana lens', 'Lens 2', 'Lens 3']);
    expect(l[0].main).toBe(true);
  });

  it('varsayılan ana lens; tercih varsa o', () => {
    const l = parseLenses(samsung);
    expect(defaultLens(l)?.deviceId).toBe('a');
    expect(pickLens(l, 'camera2 2, facing back')?.deviceId).toBe('b');
    expect(pickLens(l, 'artık olmayan lens')?.deviceId).toBe('a');
  });

  it('Firefox biçimi de tanınır', () => {
    const l = parseLenses([dev('x', 'Camera 2, Facing back, Orientation 90'), dev('y', 'Camera 0, Facing back, Orientation 90'), dev('z', 'Camera 1, Facing front, Orientation 270')]);
    expect(l.map((x) => x.deviceId)).toEqual(['y', 'x']);
    expect(defaultLens(l)?.deviceId).toBe('y');
  });

  it('kimlik 0 arka değilse ana lens yok, seçim tarayıcıda', () => {
    const l = parseLenses([dev('a', 'camera2 0, facing front'), dev('b', 'camera2 2, facing back'), dev('c', 'camera2 4, facing back')]);
    expect(l.every((x) => !x.main)).toBe(true);
    expect(defaultLens(l)).toBeNull();
  });
});

describe('parseLenses: iPhone', () => {
  const en = [
    dev('1', 'Front Camera'),
    dev('2', 'Back Triple Camera'),
    dev('3', 'Back Ultra Wide Camera'),
    dev('4', 'Back Camera'),
    dev('5', 'Back Dual Wide Camera'),
    dev('6', 'Back Telephoto Camera'),
    dev('7', 'Back Dual Camera'),
  ];
  const tr = [dev('1', 'Ön Kamera'), dev('2', 'Arka Ultra Geniş Açılı Kamera'), dev('3', 'Arka Kamera'), dev('4', 'Arka Üçlü Kamera')];

  it('ana kamera önce, sonra sanal ve ek lensler; ön kamera yok', () => {
    const l = parseLenses(en);
    expect(l.map((x) => x.name)).toEqual(['Ana kamera', 'Üçlü', 'Çift geniş', 'Çift', 'Ultra geniş', 'Telefoto']);
    expect(l[0].deviceId).toBe('4');
  });

  it('Türkçe adlar da tanınır', () => {
    const l = parseLenses(tr);
    expect(l.map((x) => x.name)).toEqual(['Ana kamera', 'Üçlü', 'Ultra geniş']);
  });

  it('varsayılan yok (Safari seçer); tercih etiketle bulunur (kimlikler her yüklemede değişir)', () => {
    const l = parseLenses(en);
    expect(defaultLens(l)).toBeNull();
    const again = parseLenses(en.map((d) => ({ ...d, deviceId: `yeni-${d.deviceId}` })));
    expect(pickLens(again, 'Back Ultra Wide Camera')?.deviceId).toBe('yeni-3');
  });
});

describe('parseLenses: sınırlar', () => {
  it('izin öncesi boş etiketler → boş liste', () => {
    expect(parseLenses([dev('', ''), dev('', '')])).toEqual([]);
  });
  it('yönü belli olmayan masaüstü kamerası listeye girmez', () => {
    expect(parseLenses([dev('w', 'FaceTime HD Camera'), dev('u', 'USB Video Device (046d:0825)')])).toEqual([]);
  });
});

describe('nextLens', () => {
  const l = parseLenses([dev('a', 'camera2 0, facing back'), dev('b', 'camera2 2, facing back')]);
  it('döngü', () => {
    expect(nextLens(l, 'a')?.deviceId).toBe('b');
    expect(nextLens(l, 'b')?.deviceId).toBe('a');
    expect(nextLens(l, 'bilinmeyen')?.deviceId).toBe('a');
    expect(nextLens([], 'a')).toBeNull();
  });
});

describe('coverPoint', () => {
  it('kutu görüntüyle aynı oranda: doğrudan oran', () => {
    expect(coverPoint(50, 25, { w: 100, h: 50 }, { w: 1920, h: 960 })).toEqual({ x: 0.5, y: 0.5 });
  });
  it('dikey kutuda yatay görüntü: yanlar kırpılır', () => {
    // 300×400 kutu, 1600×1200 görüntü → ölçek 1/3, görünen 533×400, solda 116,7 px kırpık
    const p = coverPoint(0, 200, { w: 300, h: 400 }, { w: 1600, h: 1200 });
    expect(p.y).toBeCloseTo(0.5);
    expect(p.x).toBeCloseTo(116.67 / 533.33, 3);
    expect(coverPoint(150, 200, { w: 300, h: 400 }, { w: 1600, h: 1200 }).x).toBeCloseTo(0.5);
  });
  it('görüntü boyutu yoksa orta', () => {
    expect(coverPoint(10, 10, { w: 100, h: 100 }, { w: 0, h: 0 })).toEqual({ x: 0.5, y: 0.5 });
  });
});
