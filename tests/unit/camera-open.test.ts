// K-54: arka kamerayı doğru lensle açma ve kamera yetenekleri (tarayıcısız; mediaDevices taklit).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cameraCaps, openRearCamera } from '@/lib/camera/open';
import { saveLensPref } from '@/lib/camera/lens';

type Dev = { deviceId: string; label: string };
type Video = MediaTrackConstraints & { deviceId?: { exact: string }; facingMode?: { ideal: string }; zoom?: boolean };

const ANDROID: Dev[] = [
  { deviceId: 'f', label: 'camera2 1, facing front' },
  { deviceId: 'b', label: 'camera2 2, facing back' },
  { deviceId: 'a', label: 'camera2 0, facing back' },
  { deviceId: 'c', label: 'camera2 3, facing back' },
];
const IPHONE: Dev[] = [
  { deviceId: 'i-front', label: 'Ön Kamera' },
  { deviceId: 'i-triple', label: 'Arka Üçlü Kamera' },
  { deviceId: 'i-back', label: 'Arka Kamera' },
  { deviceId: 'i-ultra', label: 'Arka Ultra Geniş Açılı Kamera' },
];

function fakeStream(id: string, o: { caps?: object; settings?: object } = {}) {
  const state = { stopped: false, applied: [] as unknown[] };
  const track = {
    readyState: 'live',
    getSettings: () => ({ deviceId: id, ...(o.settings ?? {}) }),
    getCapabilities: () => ({ ...(o.caps ?? {}) }),
    applyConstraints: async (c: unknown) => void state.applied.push(c),
    stop: () => void (state.stopped = true),
  };
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] } as unknown as MediaStream;
  return { stream, state };
}

/**
 * `browserPick`: tarayıcının "arka kamera" deyince açtığı lens. `granted`: izin daha önce verilmiş mi
 * (verilmemişse lens adları ilk açılışa dek boş gelir). `failIds`: bu lensle açmak hata verir.
 */
function setup(o: { devices: Dev[]; browserPick: string; granted?: boolean; uaData?: boolean; failIds?: string[]; caps?: object }) {
  const calls: Video[] = [];
  const opened: ReturnType<typeof fakeStream>[] = [];
  let labels = !!o.granted;
  vi.stubGlobal('navigator', {
    ...(o.uaData === false ? {} : { userAgentData: {} }),
    mediaDevices: {
      enumerateDevices: async () => o.devices.map((d) => ({ kind: 'videoinput', groupId: '', deviceId: labels ? d.deviceId : '', label: labels ? d.label : '' })),
      getSupportedConstraints: () => ({}),
      getUserMedia: async ({ video }: { video: Video }) => {
        calls.push(video);
        const id = video.deviceId?.exact ?? o.browserPick;
        if (o.failIds?.includes(id)) throw Object.assign(new Error('meşgul'), { name: 'NotReadableError' });
        labels = true;
        const s = fakeStream(id, { caps: o.caps });
        opened.push(s);
        return s.stream;
      },
    },
  });
  return { calls, opened };
}

const target = (v: Video) => v.deviceId?.exact ?? `facing:${v.facingMode?.ideal}`;

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('openRearCamera: Android', () => {
  it('ilk açılış: tarayıcı ultra genişi açarsa kapatıp ana lensle yeniden açar', async () => {
    const { calls, opened } = setup({ devices: ANDROID, browserPick: 'b' });
    const r = await openRearCamera('barcode');
    expect(calls.map(target)).toEqual(['facing:environment', 'a']);
    expect(opened[0].state.stopped).toBe(true);
    expect(opened[1].state.stopped).toBe(false);
    expect(r.lensId).toBe('a');
    expect(r.lenses.map((l) => l.name)).toEqual(['Ana lens', 'Lens 2', 'Lens 3']);
    // Barkod 1080p; Chromium'da yakınlaştırma izni istenir
    expect(calls[0]).toMatchObject({ width: { ideal: 1920 }, height: { ideal: 1080 }, zoom: true });
  });

  it('tarayıcı zaten ana lensi açtıysa yeniden açmaz', async () => {
    const { calls } = setup({ devices: ANDROID, browserPick: 'a' });
    const r = await openRearCamera('photo');
    expect(calls.map(target)).toEqual(['facing:environment']);
    expect(r.lensId).toBe('a');
    expect(calls[0]).toMatchObject({ width: { ideal: 3840 } });
  });

  it('izin verilmişse ana lensle doğrudan açar (tek açılış)', async () => {
    const { calls } = setup({ devices: ANDROID, browserPick: 'b', granted: true });
    await openRearCamera('barcode');
    expect(calls.map(target)).toEqual(['a']);
  });

  it('seçilmiş lens (adıyla) ana lensin önüne geçer', async () => {
    saveLensPref('camera2 3, facing back');
    const { calls } = setup({ devices: ANDROID, browserPick: 'b', granted: true });
    const r = await openRearCamera('barcode');
    expect(calls.map(target)).toEqual(['c']);
    expect(r.lensId).toBe('c');
  });

  it('istenen lens açılamazsa tarayıcının seçimine düşer', async () => {
    const { calls } = setup({ devices: ANDROID, browserPick: 'b', failIds: ['a'] });
    const r = await openRearCamera('barcode');
    expect(calls.map(target)).toEqual(['facing:environment', 'a', 'facing:environment']);
    expect(r.lensId).toBe('b');
  });

  it('sürekli odak destekleniyorsa açılışta istenir', async () => {
    const { opened } = setup({ devices: ANDROID, browserPick: 'a', caps: { focusMode: ['manual', 'single-shot', 'continuous'] } });
    await openRearCamera('barcode');
    expect(opened[0].state.applied).toEqual([{ advanced: [{ focusMode: 'continuous' }] }]);
  });
});

describe('openRearCamera: iPhone', () => {
  it('tarayıcının seçimi kalır; yakınlaştırma izni istenmez', async () => {
    const { calls } = setup({ devices: IPHONE, browserPick: 'i-back', uaData: false });
    const r = await openRearCamera('barcode');
    expect(calls.map(target)).toEqual(['facing:environment']);
    expect(calls[0].zoom).toBeUndefined();
    expect(r.lenses.find((l) => l.deviceId === r.lensId)?.name).toBe('Ana kamera');
  });

  it('seçilmiş lens, kimlikler değişse de (her açılışta yeni) adıyla bulunur', async () => {
    saveLensPref('Arka Üçlü Kamera');
    // İzin bu sayfada henüz yok: adlar ilk açılıştan sonra gelir, sonra seçilen lense geçilir
    const { calls } = setup({ devices: IPHONE, browserPick: 'i-back', uaData: false });
    const r = await openRearCamera('photo');
    expect(calls.map(target)).toEqual(['facing:environment', 'i-triple']);
    expect(r.lensId).toBe('i-triple');
  });
});

describe('cameraCaps', () => {
  const caps = (o: { caps?: object; settings?: object; poi?: boolean }) => {
    vi.stubGlobal('navigator', { mediaDevices: { getSupportedConstraints: () => (o.poi ? { pointsOfInterest: true } : {}) } });
    return cameraCaps(fakeStream('x', o).stream);
  };

  it('sabit odaklı lens: dokunarak netleme yok', () => {
    expect(caps({ caps: {}, poi: true }).tapFocus).toBe(false);
    expect(caps({ caps: { focusMode: ['fixed'] } }).tapFocus).toBe(false);
  });

  it('tek seferlik odak ya da kameranın bildirdiği odak noktası: var', () => {
    expect(caps({ caps: { focusMode: ['single-shot', 'continuous'] } }).tapFocus).toBe(true);
    expect(caps({ settings: { pointsOfInterest: [] }, poi: true }).tapFocus).toBe(true);
  });

  it('yakınlaştırma yalnız aralık varsa; fener', () => {
    expect(caps({ caps: { zoom: { min: 1, max: 1 } } }).zoom).toBeNull();
    expect(caps({ caps: { zoom: { min: 1, max: 8 }, torch: true } })).toMatchObject({ zoom: { min: 1, max: 8 }, torch: true });
  });

  it('yayın yoksa hiçbiri', () => {
    vi.stubGlobal('navigator', { mediaDevices: { getSupportedConstraints: () => ({ pointsOfInterest: true }) } });
    expect(cameraCaps(null)).toEqual({ zoom: null, tapFocus: false, torch: false });
  });
});
