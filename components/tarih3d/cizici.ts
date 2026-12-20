// Ortak çizici kurulumu (Faz 4'te motordan ayrıldı): WebGPU, yoksa WebGL2; ikisi de yoksa hiç kurmaz (kurulursa three
// içeriden yakalanmayan hata atar). GPU bağlamı kaybolunca three'nin kendi kaydı da kalır, üstüne `onLost` çağrılır.
import * as T from 'three/webgpu';

export async function ciziciKur(o: { antialias: boolean; forceWebGL: boolean; onLost: () => void }): Promise<T.WebGPURenderer> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  const adapter = gpu && !o.forceWebGL ? await gpu.requestAdapter().catch(() => null) : null;
  if (!adapter) {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) throw new Error('Tarayıcıda ne WebGPU ne WebGL2 var');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
  }
  const renderer = new T.WebGPURenderer({ antialias: o.antialias, forceWebGL: o.forceWebGL, powerPreference: 'high-performance' });
  const base = renderer.onDeviceLost.bind(renderer);
  renderer.onDeviceLost = (info: Parameters<typeof base>[0]) => {
    base(info);
    o.onLost();
  };
  try {
    await renderer.init();
  } catch (e) {
    try {
      renderer.dispose();
    } catch {
      /* yarım kurulmuş çizici */
    }
    throw e;
  }
  return renderer;
}
